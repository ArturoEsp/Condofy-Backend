import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { ApiEndpoint } from '@/common/decorators/api-endpoint.decorator';
import { CondominiumId } from '@/common/decorators/condominium.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCurrentSubscriptionUseCase } from '../../application/use-cases/get-current-subscription.usecase';
import { CreateCheckoutSessionUseCase } from '../../application/use-cases/create-checkout-session.usecase';
import { CreateCustomerPortalSessionUseCase } from '../../application/use-cases/create-portal-session.usecase';
import { CreateCheckoutSessionRequest } from '../dtos/requests/create-checkout.request';
import { CreatePortalSessionRequest } from '../dtos/requests/create-portal.request';
import { SubscriptionStatusResponse } from '../dtos/responses/subscription-status.response';

@ApiTags('Subscriptions')
@Controller(':condominiumKey/subscriptions')
export class SubscriptionsController {
  constructor(
    private readonly getCurrentSubscriptionUseCase: GetCurrentSubscriptionUseCase,
    private readonly createCheckoutSessionUseCase: CreateCheckoutSessionUseCase,
    private readonly createCustomerPortalSessionUseCase: CreateCustomerPortalSessionUseCase,
  ) {}

  @Get('current')
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiEndpoint({
    summary: 'Obtiene el estado actual del plan, días de prueba restantes y cotización de la membresía',
    status: HttpStatus.OK,
    type: SubscriptionStatusResponse,
    withToken: true,
  })
  async getCurrentSubscription(
    @CondominiumId() condominiumId: string,
  ): Promise<SubscriptionStatusResponse> {
    return await this.getCurrentSubscriptionUseCase.execute(condominiumId);
  }

  @Post('checkout-session')
  @Roles('ADMIN')
  @ApiEndpoint({
    summary: 'Genera la URL de Stripe Checkout para contratar o renovar la membresía (mensual o anual)',
    status: HttpStatus.CREATED,
    withToken: true,
  })
  async createCheckoutSession(
    @CondominiumId() condominiumId: string,
    @Body() dto: CreateCheckoutSessionRequest,
  ): Promise<{ checkoutUrl: string }> {
    return await this.createCheckoutSessionUseCase.execute({
      condominiumId,
      interval: dto.interval,
      customReturnUrl: dto.returnUrl,
    });
  }

  @Post('customer-portal')
  @Roles('ADMIN')
  @ApiEndpoint({
    summary: 'Genera la URL de Stripe Customer Portal para consultar y descargar facturas y gestionar tarjetas',
    status: HttpStatus.CREATED,
    withToken: true,
  })
  async createCustomerPortalSession(
    @CondominiumId() condominiumId: string,
    @Body() dto: CreatePortalSessionRequest,
  ): Promise<{ portalUrl: string }> {
    return await this.createCustomerPortalSessionUseCase.execute({
      condominiumId,
      customReturnUrl: dto.returnUrl,
    });
  }
}
