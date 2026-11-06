import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PROVIDES_NAMES } from '@/common/enums/provides-names.enums';
import { SubscriptionsRepositoryInterface } from '../../domain/repositories/subscriptions.repository.interface';
import { StripeService } from '../../infrastructure/services/stripe.service';
import { GetCurrentSubscriptionUseCase } from './get-current-subscription.usecase';

export interface CreateCheckoutCommand {
  condominiumId: string;
  interval?: 'month' | 'year';
  customReturnUrl?: string;
}

@Injectable()
export class CreateCheckoutSessionUseCase {
  constructor(
    @Inject(PROVIDES_NAMES.SubscriptionsRepository)
    private readonly repository: SubscriptionsRepositoryInterface,
    @Inject(PROVIDES_NAMES.StripeService)
    private readonly stripeService: StripeService,
    private readonly getCurrentSubscriptionUseCase: GetCurrentSubscriptionUseCase,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: CreateCheckoutCommand): Promise<{ checkoutUrl: string }> {
    if (!this.stripeService.isConfigured) {
      throw new BadRequestException(
        'La integración de pagos con Stripe no está configurada en el servidor.',
      );
    }

    const currentSub = await this.getCurrentSubscriptionUseCase.execute(
      command.condominiumId,
    );
    const condo = await this.repository.findCondominiumSubscriptionData(
      command.condominiumId,
    );

    if (!condo) {
      throw new NotFoundException('Condominio no encontrado.');
    }

    let customerId = condo.stripeCustomerId;
    if (!customerId) {
      customerId = await this.stripeService.createCustomer(
        condo.contactEmail,
        condo.name,
        {
          condominiumId: condo.id,
          condominiumKey: condo.key,
        },
      );
      await this.repository.setStripeCustomerId(condo.id, customerId);
    }

    const interval = command.interval ?? 'month';
    const isAnnual = interval === 'year';
    const activePricing = isAnnual
      ? currentSub.pricing.annual
      : currentSub.pricing.monthly;

    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ||
      process.env.FRONTEND_URL ||
      'http://localhost:5173';

    const successUrl =
      command.customReturnUrl ||
      `${frontendUrl}/admin/condominio?session_id={CHECKOUT_SESSION_ID}&payment=success`;
    const cancelUrl =
      command.customReturnUrl ||
      `${frontendUrl}/admin/condominio?payment=cancelled`;

    const checkoutUrl = await this.stripeService.createCheckoutSession({
      customerId,
      condominiumId: condo.id,
      condominiumName: condo.name,
      condominiumKey: condo.key,
      interval,
      includedHouses: currentSub.includedHouses,
      extraHouses: currentSub.extraHouses,
      basePrice: activePricing.basePrice,
      extraPerHouse: activePricing.extraPerHouse,
      successUrl,
      cancelUrl,
    });

    return { checkoutUrl };
  }
}
