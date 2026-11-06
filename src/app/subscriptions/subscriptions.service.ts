import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

import { PrismaService } from '@/core/infrastructure/persistence/prisma/prisma.service';
import { BillingIntervalEnum } from './dtos/create-checkout.dto';

export interface SubscriptionStatusResponse {
  condominiumId: string;
  condominiumName: string;
  condominiumKey: string;
  planName: string;
  planCode: string;
  isTrial: boolean;
  trialEndsAt: Date | null;
  trialDaysRemaining: number;
  subscriptionStatus: string;
  canAccess: boolean;
  housesCount: number;
  includedHouses: number;
  extraHouses: number;
  pricing: {
    monthly: {
      basePrice: number;
      extraPerHouse: number;
      total: number;
    };
    annual: {
      basePrice: number;
      extraPerHouse: number;
      total: number;
      freeMonths: number;
      savings: number;
    };
  };
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodEnd: Date | null;
  billingInterval: string;
}

@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);
  private stripe: Stripe | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const secretKey =
      this.configService.get<string>('STRIPE_SECRET_KEY') ||
      process.env.STRIPE_SECRET_KEY;

    if (secretKey) {
      this.stripe = new Stripe(secretKey);
      this.logger.log('Stripe SDK inicializado correctamente.');
    } else {
      this.logger.warn(
        'STRIPE_SECRET_KEY no está configurada. La pasarela operará en modo informativo.',
      );
    }
  }

  /**
   * Obtiene el estado actual de la suscripción, días de trial restantes y cálculo de precios
   */
  async getCurrentSubscription(
    condominiumId: string,
  ): Promise<SubscriptionStatusResponse> {
    const condo = await this.prisma.condominium.findUnique({
      where: { id: condominiumId },
      include: {
        plan: true,
        _count: {
          select: {
            houses: true,
          },
        },
      },
    });

    if (!condo) {
      throw new NotFoundException('Condominio no encontrado');
    }

    const now = new Date();

    // Si no tiene fecha límite de trial, fijar 15 días a partir de su creación
    let trialEndsAt = condo.trialEndsAt;
    if (!trialEndsAt) {
      trialEndsAt = new Date(condo.createdAt.getTime() + 15 * 24 * 60 * 60 * 1000);
      await this.prisma.condominium.update({
        where: { id: condominiumId },
        data: { trialEndsAt },
      });
    }

    const msRemaining = trialEndsAt.getTime() - now.getTime();
    const trialDaysRemaining = Math.max(
      0,
      Math.ceil(msRemaining / (1000 * 60 * 60 * 24)),
    );

    // Determinar estado efectivo
    let effectiveStatus = condo.subscriptionStatus as string;
    let isTrial = condo.isTrial;
    let canAccess = true;

    if (condo.isDisabled) {
      canAccess = false;
      effectiveStatus = 'DISABLED';
    } else if (effectiveStatus === 'MANUAL_PAYMENT') {
      // Condominio con pago directo / transferencia manual
      isTrial = false;
      canAccess = true;
    } else if (effectiveStatus === 'ACTIVE') {
      isTrial = false;
      canAccess = true;
    } else if (effectiveStatus === 'TRIALING') {
      if (now <= trialEndsAt) {
        canAccess = true;
        isTrial = true;
      } else {
        canAccess = false;
        effectiveStatus = 'EXPIRED';
        isTrial = false;
      }
    } else if (
      effectiveStatus === 'PAST_DUE' ||
      effectiveStatus === 'CANCELED' ||
      effectiveStatus === 'EXPIRED'
    ) {
      canAccess = false;
      isTrial = false;
    }

    // Cálculos de casas y precios
    const housesCount = condo._count.houses;
    const basePrice =
      condo.customPriceOverride !== null && condo.customPriceOverride !== undefined
        ? Number(condo.customPriceOverride)
        : Number(condo.plan?.basePrice ?? 990);

    const includedHouses = condo.plan?.includedHouses ?? 60;
    const extraPricePerHouse = Number(condo.plan?.extraHousePrice ?? 12);
    const extraHouses = Math.max(0, housesCount - includedHouses);

    // Precios mensuales
    const monthlyTotal = basePrice + extraHouses * extraPricePerHouse;

    // Precios anuales (10 meses = 2 meses gratis de descuento)
    const annualBase = basePrice * 10;
    const annualExtra = extraPricePerHouse * 10;
    const annualTotal = annualBase + extraHouses * annualExtra;
    const annualSavings = monthlyTotal * 12 - annualTotal;

    return {
      condominiumId: condo.id,
      condominiumName: condo.name,
      condominiumKey: condo.key,
      planName: condo.plan?.name ?? 'Plan Estándar Condofy',
      planCode: condo.plan?.code ?? 'STANDARD',
      isTrial,
      trialEndsAt,
      trialDaysRemaining,
      subscriptionStatus: effectiveStatus,
      canAccess,
      housesCount,
      includedHouses,
      extraHouses,
      pricing: {
        monthly: {
          basePrice,
          extraPerHouse: extraPricePerHouse,
          total: monthlyTotal,
        },
        annual: {
          basePrice: annualBase,
          extraPerHouse: annualExtra,
          total: annualTotal,
          freeMonths: 2,
          savings: annualSavings,
        },
      },
      stripeCustomerId: condo.stripeCustomerId,
      stripeSubscriptionId: condo.stripeSubscriptionId,
      currentPeriodEnd: condo.currentPeriodEnd,
      billingInterval: condo.billingInterval ?? 'month',
    };
  }

  /**
   * Crea una sesión de Stripe Checkout para contratar o renovar la membresía
   */
  async createCheckoutSession(
    condominiumId: string,
    interval: BillingIntervalEnum = BillingIntervalEnum.MONTH,
    customReturnUrl?: string,
  ): Promise<{ checkoutUrl: string }> {
    if (!this.stripe) {
      throw new BadRequestException(
        'La integración de pagos con Stripe no está configurada en el servidor (STRIPE_SECRET_KEY ausente).',
      );
    }

    const currentSub = await this.getCurrentSubscription(condominiumId);
    const condo = await this.prisma.condominium.findUnique({
      where: { id: condominiumId },
    });

    if (!condo) {
      throw new NotFoundException('Condominio no encontrado');
    }

    // 1. Obtener o crear Customer en Stripe
    let customerId = condo.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripe.customers.create({
        email: condo.contactEmail || undefined,
        name: condo.name,
        metadata: {
          condominiumId: condo.id,
          condominiumKey: condo.key,
        },
      });
      customerId = customer.id;

      await this.prisma.condominium.update({
        where: { id: condo.id },
        data: { stripeCustomerId: customerId },
      });
    }

    const isAnnual = interval === BillingIntervalEnum.YEAR;
    const priceData = isAnnual
      ? currentSub.pricing.annual
      : currentSub.pricing.monthly;

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ||
      process.env.FRONTEND_URL ||
      'http://localhost:5173';

    const successUrl =
      customReturnUrl ||
      `${frontendUrl}/admin/condominio?session_id={CHECKOUT_SESSION_ID}&payment=success`;
    const cancelUrl =
      customReturnUrl ||
      `${frontendUrl}/admin/condominio?payment=cancelled`;

    // 2. Construir ítems recurrentes para Stripe Checkout
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        price_data: {
          currency: 'mxn',
          product_data: {
            name: `Membresía Condofy - ${condo.name} (${currentSub.includedHouses} casas)`,
            description: isAnnual
              ? 'Plan Anual de administración condominal (incluye 2 meses gratis)'
              : 'Plan Mensual de administración condominal',
          },
          unit_amount: Math.round(priceData.basePrice * 100),
          recurring: {
            interval: isAnnual ? 'year' : 'month',
          },
        },
        quantity: 1,
      },
    ];

    // Casas adicionales si aplican
    if (currentSub.extraHouses > 0) {
      lineItems.push({
        price_data: {
          currency: 'mxn',
          product_data: {
            name: `Casas Adicionales (${currentSub.extraHouses} unidades)`,
            description: isAnnual
              ? `Cuota anual por casas excedentes ($${priceData.extraPerHouse} MXN c/u al año)`
              : `Cuota mensual por casas excedentes ($${priceData.extraPerHouse} MXN c/u al mes)`,
          },
          unit_amount: Math.round(priceData.extraPerHouse * 100),
          recurring: {
            interval: isAnnual ? 'year' : 'month',
          },
        },
        quantity: currentSub.extraHouses,
      });
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: lineItems,
      success_url: successUrl,
      cancel_url: cancelUrl,
      subscription_data: {
        metadata: {
          condominiumId: condo.id,
          condominiumKey: condo.key,
          interval,
          housesCount: currentSub.housesCount.toString(),
        },
      },
      metadata: {
        condominiumId: condo.id,
        interval,
      },
    });

    if (!session.url) {
      throw new InternalServerErrorException(
        'No se pudo generar la URL de Stripe Checkout.',
      );
    }

    return { checkoutUrl: session.url };
  }

  /**
   * Genera la sesión efímera del Stripe Customer Portal para gestionar métodos de pago y ver facturas
   */
  async createCustomerPortalSession(
    condominiumId: string,
    customReturnUrl?: string,
  ): Promise<{ portalUrl: string }> {
    if (!this.stripe) {
      throw new BadRequestException(
        'Stripe no está configurado en el servidor (STRIPE_SECRET_KEY ausente).',
      );
    }

    const condo = await this.prisma.condominium.findUnique({
      where: { id: condominiumId },
    });

    if (!condo) {
      throw new NotFoundException('Condominio no encontrado');
    }

    if (!condo.stripeCustomerId) {
      throw new BadRequestException(
        'Aún no existe una cuenta de facturación en Stripe para este condominio. Contrata un plan primero.',
      );
    }

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ||
      process.env.FRONTEND_URL ||
      'http://localhost:5173';

    const returnUrl = customReturnUrl || `${frontendUrl}/admin/condominio`;

    const portalSession = await this.stripe.billingPortal.sessions.create({
      customer: condo.stripeCustomerId,
      return_url: returnUrl,
    });

    return { portalUrl: portalSession.url };
  }

  /**
   * Procesa los webhooks entrantes de Stripe con verificación de firma criptográfica
   */
  async handleWebhook(signature: string, rawBody: Buffer): Promise<{ received: boolean }> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe no está inicializado.');
    }

    const webhookSecret =
      this.configService.get<string>('STRIPE_WEBHOOK_SECRET') ||
      process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      throw new InternalServerErrorException(
        'STRIPE_WEBHOOK_SECRET no está configurada.',
      );
    }

    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err: any) {
      this.logger.error(`Error verificando firma de webhook de Stripe: ${err.message}`);
      throw new BadRequestException(`Firma de webhook inválida: ${err.message}`);
    }

    this.logger.log(`Procesando evento de Stripe: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const condominiumId =
          session.metadata?.condominiumId ||
          (session.client_reference_id as string);

        if (condominiumId && session.subscription) {
          const interval = session.metadata?.interval || 'month';
          await this.prisma.condominium.update({
            where: { id: condominiumId },
            data: {
              stripeCustomerId: session.customer as string,
              stripeSubscriptionId: session.subscription as string,
              subscriptionStatus: 'ACTIVE',
              isTrial: false,
              billingInterval: interval,
            },
          });
          this.logger.log(`Condominio ${condominiumId} activado exitosamente con Stripe.`);
        }
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        if (customerId) {
          const lines = invoice.lines.data;
          const periodEnd = lines.length > 0 && lines[0].period?.end
            ? new Date(lines[0].period.end * 1000)
            : null;

          await this.prisma.condominium.updateMany({
            where: { stripeCustomerId: customerId },
            data: {
              subscriptionStatus: 'ACTIVE',
              isTrial: false,
              ...(periodEnd && { currentPeriodEnd: periodEnd }),
            },
          });
          this.logger.log(`Factura pagada para cliente Stripe ${customerId}.`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        if (customerId) {
          await this.prisma.condominium.updateMany({
            where: { stripeCustomerId: customerId },
            data: {
              subscriptionStatus: 'PAST_DUE',
            },
          });
          this.logger.warn(`Pago fallido para cliente Stripe ${customerId}. Estado actualizado a PAST_DUE.`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = sub.customer as string;

        if (customerId) {
          await this.prisma.condominium.updateMany({
            where: { stripeCustomerId: customerId },
            data: {
              subscriptionStatus: 'CANCELED',
            },
          });
          this.logger.log(`Suscripción cancelada para cliente Stripe ${customerId}.`);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId = sub.customer as string;

        if (customerId) {
          const status = sub.status;
          let mappedStatus: 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'TRIALING' = 'ACTIVE';

          if (status === 'past_due' || status === 'unpaid') {
            mappedStatus = 'PAST_DUE';
          } else if (status === 'canceled') {
            mappedStatus = 'CANCELED';
          } else if (status === 'trialing') {
            mappedStatus = 'TRIALING';
          }

          const currentPeriodEnd = (sub as any).current_period_end
            ? new Date((sub as any).current_period_end * 1000)
            : null;

          await this.prisma.condominium.updateMany({
            where: { stripeCustomerId: customerId },
            data: {
              subscriptionStatus: mappedStatus,
              cancelAtPeriodEnd: sub.cancel_at_period_end,
              ...(currentPeriodEnd && { currentPeriodEnd }),
            },
          });
        }
        break;
      }

      default:
        this.logger.debug(`Evento de Stripe ${event.type} omitido.`);
    }

    return { received: true };
  }
}
