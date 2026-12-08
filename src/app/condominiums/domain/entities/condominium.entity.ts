import type { Prisma } from '@/core/infrastructure/persistence/prisma/generated/client';

export class CondominiumEntity {
  id: string;
  key: string;
  name: string;
  description?: string | null;
  googleMapsUrl?: string | null;
  address?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  planId?: string | null;
  isTrial?: boolean;
  customPriceOverride?: Prisma.Decimal | number | string | null;
  isDisabled?: boolean;
  maxUsersPerHouse?: number | null;
  createdAt: Date;
  updatedAt: Date;
}
