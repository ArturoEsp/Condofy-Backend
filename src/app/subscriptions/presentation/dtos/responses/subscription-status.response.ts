import { ApiProperty } from '@nestjs/swagger';
import {
  AnnualPricingBreakdownEntity,
  PlanPricingBreakdownEntity,
  SubscriptionDetailsEntity,
  SubscriptionStatusType,
} from '../../../domain/entities/subscription.entity';

export class PricingTierResponse implements PlanPricingBreakdownEntity {
  @ApiProperty() basePrice: number;
  @ApiProperty() extraPerHouse: number;
  @ApiProperty() total: number;
}

export class AnnualPricingTierResponse
  extends PricingTierResponse
  implements AnnualPricingBreakdownEntity
{
  @ApiProperty() freeMonths: number;
  @ApiProperty() savings: number;
}

export class SubscriptionPricingResponse {
  @ApiProperty({ type: PricingTierResponse })
  monthly: PricingTierResponse;

  @ApiProperty({ type: AnnualPricingTierResponse })
  annual: AnnualPricingTierResponse;
}

export class SubscriptionStatusResponse implements SubscriptionDetailsEntity {
  @ApiProperty() condominiumId: string;
  @ApiProperty() condominiumName: string;
  @ApiProperty() condominiumKey: string;
  @ApiProperty() planName: string;
  @ApiProperty() planCode: string;
  @ApiProperty() isTrial: boolean;
  @ApiProperty({ nullable: true }) trialEndsAt: Date | null;
  @ApiProperty() trialDaysRemaining: number;
  @ApiProperty() subscriptionStatus: SubscriptionStatusType;
  @ApiProperty() canAccess: boolean;
  @ApiProperty() housesCount: number;
  @ApiProperty() includedHouses: number;
  @ApiProperty() extraHouses: number;
  @ApiProperty({ type: SubscriptionPricingResponse })
  pricing: SubscriptionPricingResponse;
  @ApiProperty({ nullable: true }) stripeCustomerId: string | null;
  @ApiProperty({ nullable: true }) stripeSubscriptionId: string | null;
  @ApiProperty({ nullable: true }) currentPeriodEnd: Date | null;
  @ApiProperty() billingInterval: string;
}
