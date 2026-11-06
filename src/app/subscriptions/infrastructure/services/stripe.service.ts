import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

export interface CreateCheckoutParams {
  customerId: string;
  condominiumId: string;
  condominiumName: string;
  condominiumKey: string;
  interval: 'month' | 'year';
  includedHouses: number;
  extraHouses: number;
  basePrice: number;
  extraPerHouse: number;
  successUrl: string;
  cancelUrl: string;
}

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe | null = null;

  constructor(private readonly configService: ConfigService) {
    const secretKey =
      this.configService.get<string>('STRIPE_SECRET_KEY') ||
      process.env.STRIPE_SECRET_KEY;

    if (secretKey) {
      const StripeConstructor =
        (Stripe as unknown as { default?: typeof Stripe }).default || Stripe;
      this.stripe = new StripeConstructor(secretKey);
      this.logger.log('Stripe SDK inicializado correctamente.');
    } else {
      this.logger.warn('STRIPE_SECRET_KEY no está configurada.');
    }
  }

  get isConfigured(): boolean {
    return this.stripe !== null;
  }

  async createCustomer(
    email: string | null,
    name: string,
    metadata: Record<string, string>,
  ): Promise<string> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe no está configurado en el servidor.');
    }

    const customer = await this.stripe.customers.create({
      email: email ?? undefined,
      name,
      metadata,
    });

    return customer.id;
  }

  async createCheckoutSession(params: CreateCheckoutParams): Promise<string> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe no está configurado en el servidor.');
    }

    const isAnnual = params.interval === 'year';
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      {
        price_data: {
          currency: 'mxn',
          product_data: {
            name: `Membresía Condofy - ${params.condominiumName} (${params.includedHouses} casas)`,
            description: isAnnual
              ? 'Plan Anual de administración condominal (incluye 2 meses gratis)'
              : 'Plan Mensual de administración condominal',
          },
          unit_amount: Math.round(params.basePrice * 100),
          recurring: {
            interval: isAnnual ? 'year' : 'month',
          },
        },
        quantity: 1,
      },
    ];

    if (params.extraHouses > 0) {
      lineItems.push({
        price_data: {
          currency: 'mxn',
          product_data: {
            name: `Casas Adicionales (${params.extraHouses} unidades)`,
            description: isAnnual
              ? `Cuota anual por casas excedentes ($${params.extraPerHouse} MXN c/u al año)`
              : `Cuota mensual por casas excedentes ($${params.extraPerHouse} MXN c/u al mes)`,
          },
          unit_amount: Math.round(params.extraPerHouse * 100),
          recurring: {
            interval: isAnnual ? 'year' : 'month',
          },
        },
        quantity: params.extraHouses,
      });
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: params.customerId,
      mode: 'subscription',
      line_items: lineItems,
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      subscription_data: {
        metadata: {
          condominiumId: params.condominiumId,
          condominiumKey: params.condominiumKey,
          interval: params.interval,
        },
      },
      metadata: {
        condominiumId: params.condominiumId,
        interval: params.interval,
      },
    });

    if (!session.url) {
      throw new InternalServerErrorException(
        'Stripe no devolvió una URL válida para la sesión de Checkout.',
      );
    }

    return session.url;
  }

  async createPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<string> {
    if (!this.stripe) {
      throw new BadRequestException('Stripe no está configurado en el servidor.');
    }

    const portal = await this.stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    return portal.url;
  }

  verifyWebhookSignature(rawBody: Buffer, signature: string): Stripe.Event {
    if (!this.stripe) {
      throw new BadRequestException('Stripe no está configurado en el servidor.');
    }

    const webhookSecret =
      this.configService.get<string>('STRIPE_WEBHOOK_SECRET') ||
      process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      throw new InternalServerErrorException(
        'STRIPE_WEBHOOK_SECRET no está configurada.',
      );
    }

    try {
      return this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      this.logger.error(`Error verificando firma de Stripe: ${message}`);
      throw new BadRequestException(`Firma de webhook inválida: ${message}`);
    }
  }
}
