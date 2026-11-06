import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from '@/core/infrastructure/persistence/prisma/prisma.module';
import { PROVIDES_NAMES } from '@/common/enums/provides-names.enums';
import { SubscriptionsPrismaRepository } from './infrastructure/repositories/subscriptions.prisma.repository';
import { StripeService } from './infrastructure/services/stripe.service';
import { GetCurrentSubscriptionUseCase } from './application/use-cases/get-current-subscription.usecase';
import { CreateCheckoutSessionUseCase } from './application/use-cases/create-checkout-session.usecase';
import { CreateCustomerPortalSessionUseCase } from './application/use-cases/create-portal-session.usecase';
import { HandleStripeWebhookUseCase } from './application/use-cases/handle-stripe-webhook.usecase';
import { SubscriptionsController } from './presentation/controllers/subscriptions.controller';
import { SubscriptionsWebhookController } from './presentation/controllers/subscriptions-webhook.controller';

@Module({
  imports: [PrismaModule, ConfigModule],
  controllers: [SubscriptionsController, SubscriptionsWebhookController],
  providers: [
    {
      provide: PROVIDES_NAMES.SubscriptionsRepository,
      useClass: SubscriptionsPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.StripeService,
      useClass: StripeService,
    },
    GetCurrentSubscriptionUseCase,
    CreateCheckoutSessionUseCase,
    CreateCustomerPortalSessionUseCase,
    HandleStripeWebhookUseCase,
  ],
  exports: [
    PROVIDES_NAMES.SubscriptionsRepository,
    GetCurrentSubscriptionUseCase,
  ],
})
export class SubscriptionsModule {}
