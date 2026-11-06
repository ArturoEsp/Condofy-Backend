export type SubscriptionStatusType =
  | 'TRIALING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'CANCELED'
  | 'EXPIRED'
  | 'MANUAL_PAYMENT'
  | 'DISABLED';

export interface PlanPricingBreakdownEntity {
  basePrice: number;
  extraPerHouse: number;
  total: number;
}

export interface AnnualPricingBreakdownEntity extends PlanPricingBreakdownEntity {
  freeMonths: number;
  savings: number;
}

export interface SubscriptionDetailsEntity {
  condominiumId: string;
  condominiumName: string;
  condominiumKey: string;
  planName: string;
  planCode: string;
  isTrial: boolean;
  trialEndsAt: Date | null;
  trialDaysRemaining: number;
  subscriptionStatus: SubscriptionStatusType;
  canAccess: boolean;
  housesCount: number;
  includedHouses: number;
  extraHouses: number;
  pricing: {
    monthly: PlanPricingBreakdownEntity;
    annual: AnnualPricingBreakdownEntity;
  };
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  currentPeriodEnd: Date | null;
  billingInterval: string;
}
