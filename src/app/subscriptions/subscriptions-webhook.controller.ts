import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  RawBodyRequest,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';

import { Public } from '@/common/decorators/public.decorator';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('Subscriptions Webhook')
@Controller('subscriptions/webhook')
export class SubscriptionsWebhookController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  @Public()
  @SkipThrottle()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Endpoint receptor de eventos asíncronos de Stripe (Webhooks)',
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Evento procesado' })
  async handleStripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() req: RawBodyRequest<Request>,
  ) {
    if (!signature) {
      throw new BadRequestException('Falta la cabecera stripe-signature');
    }

    const rawBody = req.rawBody;
    if (!rawBody) {
      throw new BadRequestException(
        'El cuerpo de la petición no contiene rawBody para validar la firma de Stripe',
      );
    }

    return await this.subscriptionsService.handleWebhook(signature, rawBody);
  }
}
