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
import { SubscriptionsService } from './subscriptions.service';
import { CreateCheckoutSessionDto } from './dtos/create-checkout.dto';
import { CreatePortalSessionDto } from './dtos/create-portal.dto';

@ApiTags('Subscriptions')
@Controller(':condominiumKey/subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('current')
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiEndpoint({
    summary: 'Obtiene el estado actual del plan, días de prueba restantes y cotización de la membresía',
    status: HttpStatus.OK,
    withToken: true,
  })
  async getCurrentSubscription(@CondominiumId() condominiumId: string) {
    return await this.subscriptionsService.getCurrentSubscription(condominiumId);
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
    @Body() dto: CreateCheckoutSessionDto,
  ) {
    return await this.subscriptionsService.createCheckoutSession(
      condominiumId,
      dto.interval,
      dto.returnUrl,
    );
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
    @Body() dto: CreatePortalSessionDto,
  ) {
    return await this.subscriptionsService.createCustomerPortalSession(
      condominiumId,
      dto.returnUrl,
    );
  }
}
