import { SubscriptionStatusType } from '../entities/subscription.entity';

export interface CondominiumSubscriptionData {
  id: string;
  name: string;
  key: string;
  contactEmail: string | null;
  createdAt: Date;
  isDisabled: boolean;
  isTrial: boolean;
  trialEndsAt: Date | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  subscriptionStatus: string;
  billingInterval: string | null;
  currentPeriodEnd: Date | null;
  customPriceOverride: number | null;
  housesCount: number;
  plan: {
    id: string;
    code: string;
    name: string;
    basePrice: number;
    includedHouses: number;
    extraHousePrice: number;
  } | null;
}

export interface SubscriptionsRepositoryInterface {
  findCondominiumSubscriptionData(
    condominiumId: string,
  ): Promise<CondominiumSubscriptionData | null>;

  setTrialEndsAt(
    condominiumId: string,
    trialEndsAt: Date,
  ): Promise<void>;

  setStripeCustomerId(
    condominiumId: string,
    stripeCustomerId: string,
  ): Promise<void>;

  activateSubscription(
    condominiumId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
    billingInterval: string,
  ): Promise<void>;

  updateSubscriptionStatusByCustomer(
    stripeCustomerId: string,
    status: SubscriptionStatusType,
    currentPeriodEnd?: Date | null,
    cancelAtPeriodEnd?: boolean,
  ): Promise<void>;
}
