-- AlterEnum
ALTER TYPE "ParcelStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "ParcelDelivery" ADD COLUMN "cancelledAt" TIMESTAMP(3),
ADD COLUMN "cancelledById" TEXT,
ADD COLUMN "cancellationReason" TEXT;

-- AddForeignKey
ALTER TABLE "ParcelDelivery" ADD CONSTRAINT "ParcelDelivery_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
