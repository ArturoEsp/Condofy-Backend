import { Inject, Injectable, Logger } from '@nestjs/common';
import type Stripe from 'stripe';
import { PROVIDES_NAMES } from '@/common/enums/provides-names.enums';
import { SubscriptionsRepositoryInterface } from '../../domain/repositories/subscriptions.repository.interface';
import { StripeService } from '../../infrastructure/services/stripe.service';
import { SubscriptionStatusType } from '../../domain/entities/subscription.entity';

@Injectable()
export class HandleStripeWebhookUseCase {
  private readonly logger = new Logger(HandleStripeWebhookUseCase.name);

  constructor(
    @Inject(PROVIDES_NAMES.SubscriptionsRepository)
    private readonly repository: SubscriptionsRepositoryInterface,
    @Inject(PROVIDES_NAMES.StripeService)
    private readonly stripeService: StripeService,
  ) {}

  async execute(
    signature: string,
    rawBody: Buffer,
  ): Promise<{ received: boolean }> {
    const event = this.stripeService.verifyWebhookSignature(rawBody, signature);

    this.logger.log(`Procesando evento de Stripe: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const condominiumId =
          session.metadata?.condominiumId ||
          (session.client_reference_id as string | undefined);

        const customerId =
          typeof session.customer === 'string'
            ? session.customer
            : session.customer?.id;

        const subscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : session.subscription?.id;

        if (condominiumId && customerId && subscriptionId) {
          const interval = session.metadata?.interval || 'month';
          await this.repository.activateSubscription(
            condominiumId,
            customerId,
            subscriptionId,
            interval,
          );
          this.logger.log(
            `Condominio ${condominiumId} activado exitosamente tras checkout.`,
          );
        }
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId =
          typeof invoice.customer === 'string'
            ? invoice.customer
            : invoice.customer?.id;

        if (customerId) {
          const lines = invoice.lines.data;
          const periodEnd =
            lines.length > 0 && lines[0].period?.end
              ? new Date(lines[0].period.end * 1000)
              : null;

          await this.repository.updateSubscriptionStatusByCustomer(
            customerId,
            'ACTIVE',
            periodEnd,
          );
          this.logger.log(`Factura pagada para cliente Stripe ${customerId}.`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId =
          typeof invoice.customer === 'string'
            ? invoice.customer
            : invoice.customer?.id;

        if (customerId) {
          await this.repository.updateSubscriptionStatusByCustomer(
            customerId,
            'PAST_DUE',
          );
          this.logger.warn(
            `Pago fallido para cliente Stripe ${customerId}. Marcado como PAST_DUE.`,
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId =
          typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;

        if (customerId) {
          await this.repository.updateSubscriptionStatusByCustomer(
            customerId,
            'CANCELED',
          );
          this.logger.log(
            `Suscripción cancelada para cliente Stripe ${customerId}.`,
          );
        }
        break;
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription;
        const customerId =
          typeof sub.customer === 'string' ? sub.customer : sub.customer?.id;

        if (customerId) {
          let mappedStatus: SubscriptionStatusType = 'ACTIVE';

          if (sub.status === 'past_due' || sub.status === 'unpaid') {
            mappedStatus = 'PAST_DUE';
          } else if (sub.status === 'canceled') {
            mappedStatus = 'CANCELED';
          } else if (sub.status === 'trialing') {
            mappedStatus = 'TRIALING';
          }

          // Obtenemos period_end de los items si está disponible
          const firstItem = sub.items?.data?.[0];
          const periodEnd = (
            firstItem as unknown as { current_period_end?: number }
          )?.current_period_end
            ? new Date(
                (firstItem as unknown as { current_period_end: number })
                  .current_period_end * 1000,
              )
            : null;

          await this.repository.updateSubscriptionStatusByCustomer(
            customerId,
            mappedStatus,
            periodEnd,
            sub.cancel_at_period_end,
          );
        }
        break;
      }

      default:
        this.logger.debug(`Evento ${event.type} no requiere acción directa.`);
    }

    return { received: true };
  }
}
