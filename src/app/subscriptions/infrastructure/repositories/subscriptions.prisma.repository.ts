import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/infrastructure/persistence/prisma/prisma.service';
import {
  CondominiumSubscriptionData,
  SubscriptionsRepositoryInterface,
} from '../../domain/repositories/subscriptions.repository.interface';
import { SubscriptionStatusType } from '../../domain/entities/subscription.entity';
import { SubscriptionStatus } from '@/core/infrastructure/persistence/prisma/generated/enums';

@Injectable()
export class SubscriptionsPrismaRepository
  implements SubscriptionsRepositoryInterface
{
  constructor(private readonly prisma: PrismaService) {}

  async findCondominiumSubscriptionData(
    condominiumId: string,
  ): Promise<CondominiumSubscriptionData | null> {
    const condo = await this.prisma.condominium.findUnique({
      where: { id: condominiumId },
      include: {
        plan: true,
        _count: {
          select: {
            houses: true,
          },
        },
      },
    });

    if (!condo) {
      return null;
    }

    return {
      id: condo.id,
      name: condo.name,
      key: condo.key,
      contactEmail: condo.contactEmail,
      createdAt: condo.createdAt,
      isDisabled: condo.isDisabled,
      isTrial: condo.isTrial,
      trialEndsAt: condo.trialEndsAt,
      stripeCustomerId: condo.stripeCustomerId,
      stripeSubscriptionId: condo.stripeSubscriptionId,
      subscriptionStatus: condo.subscriptionStatus,
      billingInterval: condo.billingInterval,
      currentPeriodEnd: condo.currentPeriodEnd,
      customPriceOverride:
        condo.customPriceOverride !== null &&
        condo.customPriceOverride !== undefined
          ? Number(condo.customPriceOverride)
          : null,
      housesCount: condo._count.houses,
      plan: condo.plan
        ? {
            id: condo.plan.id,
            code: condo.plan.code,
            name: condo.plan.name,
            basePrice: Number(condo.plan.basePrice),
            includedHouses: condo.plan.includedHouses,
            extraHousePrice: Number(condo.plan.extraHousePrice),
          }
        : null,
    };
  }

  async setTrialEndsAt(
    condominiumId: string,
    trialEndsAt: Date,
  ): Promise<void> {
    await this.prisma.condominium.update({
      where: { id: condominiumId },
      data: { trialEndsAt },
    });
  }

  async setStripeCustomerId(
    condominiumId: string,
    stripeCustomerId: string,
  ): Promise<void> {
    await this.prisma.condominium.update({
      where: { id: condominiumId },
      data: { stripeCustomerId },
    });
  }

  async activateSubscription(
    condominiumId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
    billingInterval: string,
  ): Promise<void> {
    await this.prisma.condominium.update({
      where: { id: condominiumId },
      data: {
        stripeCustomerId,
        stripeSubscriptionId,
        subscriptionStatus: SubscriptionStatus.ACTIVE,
        isTrial: false,
        billingInterval,
      },
    });
  }

  async updateSubscriptionStatusByCustomer(
    stripeCustomerId: string,
    status: SubscriptionStatusType,
    currentPeriodEnd?: Date | null,
    cancelAtPeriodEnd?: boolean,
  ): Promise<void> {
    await this.prisma.condominium.updateMany({
      where: { stripeCustomerId },
      data: {
        subscriptionStatus: status as SubscriptionStatus,
        ...(status === 'ACTIVE' && { isTrial: false }),
        ...(currentPeriodEnd !== undefined && { currentPeriodEnd }),
        ...(cancelAtPeriodEnd !== undefined && { cancelAtPeriodEnd }),
      },
    });
  }
}
