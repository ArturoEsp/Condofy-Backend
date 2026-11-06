-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'EXPIRED', 'MANUAL_PAYMENT');

-- AlterTable
ALTER TABLE "Condominium"
  ALTER COLUMN "isTrial" SET DEFAULT true,
  ADD COLUMN IF NOT EXISTS "trialEndsAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "stripeCustomerId" TEXT,
  ADD COLUMN IF NOT EXISTS "stripeSubscriptionId" TEXT,
  ADD COLUMN IF NOT EXISTS "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'TRIALING',
  ADD COLUMN IF NOT EXISTS "currentPeriodEnd" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "billingInterval" TEXT DEFAULT 'month',
  ADD COLUMN IF NOT EXISTS "cancelAtPeriodEnd" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Condominium_stripeCustomerId_key" ON "Condominium"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "Condominium_stripeSubscriptionId_key" ON "Condominium"("stripeSubscriptionId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Condominium_subscriptionStatus_idx" ON "Condominium"("subscriptionStatus");
