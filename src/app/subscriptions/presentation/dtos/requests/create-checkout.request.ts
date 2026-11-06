import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum BillingIntervalEnum {
  MONTH = 'month',
  YEAR = 'year',
}

export class CreateCheckoutSessionRequest {
  @ApiPropertyOptional({
    description: 'Intervalo de facturación: mensual o anual (con 2 meses gratis)',
    enum: BillingIntervalEnum,
    default: BillingIntervalEnum.MONTH,
  })
  @IsOptional()
  @IsEnum(BillingIntervalEnum)
  interval?: BillingIntervalEnum = BillingIntervalEnum.MONTH;

  @ApiPropertyOptional({
    description: 'URL de retorno personalizada tras completar el pago',
  })
  @IsOptional()
  @IsString()
  returnUrl?: string;
}
