import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PROVIDES_NAMES } from '@/common/enums/provides-names.enums';
import { SubscriptionsRepositoryInterface } from '../../domain/repositories/subscriptions.repository.interface';
import {
  SubscriptionDetailsEntity,
  SubscriptionStatusType,
} from '../../domain/entities/subscription.entity';

@Injectable()
export class GetCurrentSubscriptionUseCase {
  constructor(
    @Inject(PROVIDES_NAMES.SubscriptionsRepository)
    private readonly repository: SubscriptionsRepositoryInterface,
  ) {}

  async execute(condominiumId: string): Promise<SubscriptionDetailsEntity> {
    const condo = await this.repository.findCondominiumSubscriptionData(condominiumId);

    if (!condo) {
      throw new NotFoundException('Condominio no encontrado.');
    }

    const now = new Date();

    // Si no tiene fecha de trial definida, asignar 15 días tras su creación
    let trialEndsAt = condo.trialEndsAt;
    if (!trialEndsAt) {
      trialEndsAt = new Date(condo.createdAt.getTime() + 15 * 24 * 60 * 60 * 1000);
      await this.repository.setTrialEndsAt(condominiumId, trialEndsAt);
    }

    const msRemaining = trialEndsAt.getTime() - now.getTime();
    const trialDaysRemaining = Math.max(
      0,
      Math.ceil(msRemaining / (1000 * 60 * 60 * 24)),
    );

    let effectiveStatus: SubscriptionStatusType = condo.subscriptionStatus as SubscriptionStatusType;
    let isTrial = condo.isTrial;
    let canAccess = true;

    if (condo.isDisabled) {
      canAccess = false;
      effectiveStatus = 'DISABLED';
    } else if (effectiveStatus === 'MANUAL_PAYMENT') {
      isTrial = false;
      canAccess = true;
    } else if (effectiveStatus === 'ACTIVE') {
      isTrial = false;
      canAccess = true;
    } else if (effectiveStatus === 'TRIALING') {
      if (now <= trialEndsAt) {
        canAccess = true;
        isTrial = true;
      } else {
        canAccess = false;
        effectiveStatus = 'EXPIRED';
        isTrial = false;
      }
    } else if (
      effectiveStatus === 'PAST_DUE' ||
      effectiveStatus === 'CANCELED' ||
      effectiveStatus === 'EXPIRED'
    ) {
      canAccess = false;
      isTrial = false;
    }

    const housesCount = condo.housesCount;
    const basePrice =
      condo.customPriceOverride !== null && condo.customPriceOverride !== undefined
        ? condo.customPriceOverride
        : (condo.plan?.basePrice ?? 990);

    const includedHouses = condo.plan?.includedHouses ?? 60;
    const extraPricePerHouse = condo.plan?.extraHousePrice ?? 12;
    const extraHouses = Math.max(0, housesCount - includedHouses);

    // Mensual
    const monthlyTotal = basePrice + extraHouses * extraPricePerHouse;

    // Anual (10 meses cobrados = 2 meses gratis de descuento)
    const annualBase = basePrice * 10;
    const annualExtra = extraPricePerHouse * 10;
    const annualTotal = annualBase + extraHouses * annualExtra;
    const annualSavings = monthlyTotal * 12 - annualTotal;

    return {
      condominiumId: condo.id,
      condominiumName: condo.name,
      condominiumKey: condo.key,
      planName: condo.plan?.name ?? 'Plan Estándar Condofy',
      planCode: condo.plan?.code ?? 'STANDARD',
      isTrial,
      trialEndsAt,
      trialDaysRemaining,
      subscriptionStatus: effectiveStatus,
      canAccess,
      housesCount,
      includedHouses,
      extraHouses,
      pricing: {
        monthly: {
          basePrice,
          extraPerHouse: extraPricePerHouse,
          total: monthlyTotal,
        },
        annual: {
          basePrice: annualBase,
          extraPerHouse: annualExtra,
          total: annualTotal,
          freeMonths: 2,
          savings: annualSavings,
        },
      },
      stripeCustomerId: condo.stripeCustomerId,
      stripeSubscriptionId: condo.stripeSubscriptionId,
      currentPeriodEnd: condo.currentPeriodEnd,
      billingInterval: condo.billingInterval ?? 'month',
    };
  }
}
