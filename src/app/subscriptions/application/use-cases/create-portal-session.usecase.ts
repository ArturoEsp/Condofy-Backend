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

export interface CreatePortalCommand {
  condominiumId: string;
  customReturnUrl?: string;
}

@Injectable()
export class CreateCustomerPortalSessionUseCase {
  constructor(
    @Inject(PROVIDES_NAMES.SubscriptionsRepository)
    private readonly repository: SubscriptionsRepositoryInterface,
    @Inject(PROVIDES_NAMES.StripeService)
    private readonly stripeService: StripeService,
    private readonly configService: ConfigService,
  ) {}

  async execute(command: CreatePortalCommand): Promise<{ portalUrl: string }> {
    if (!this.stripeService.isConfigured) {
      throw new BadRequestException(
        'Stripe no está configurado en el servidor.',
      );
    }

    const condo = await this.repository.findCondominiumSubscriptionData(
      command.condominiumId,
    );

    if (!condo) {
      throw new NotFoundException('Condominio no encontrado.');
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

    const returnUrl = command.customReturnUrl || `${frontendUrl}/admin/condominio`;

    const portalUrl = await this.stripeService.createPortalSession(
      condo.stripeCustomerId,
      returnUrl,
    );

    return { portalUrl };
  }
}
