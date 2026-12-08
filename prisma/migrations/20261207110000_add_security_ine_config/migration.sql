-- CreateEnum
CREATE TYPE "InePhotoPolicy" AS ENUM ('DISABLED', 'OPTIONAL', 'REQUIRED');

-- AlterTable
ALTER TABLE "AccessLog" ADD COLUMN "inePhotoKey" TEXT;

-- AlterTable
ALTER TABLE "GeneralProviderAccess" ADD COLUMN "inePhotoKey" TEXT;

-- CreateTable
CREATE TABLE "CondominiumSecurityConfig" (
    "id" TEXT NOT NULL,
    "condominiumId" TEXT NOT NULL,
    "generalProvidersInePolicy" "InePhotoPolicy" NOT NULL DEFAULT 'OPTIONAL',
    "visitorsInePolicy" "InePhotoPolicy" NOT NULL DEFAULT 'DISABLED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CondominiumSecurityConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CondominiumSecurityConfig_condominiumId_key" ON "CondominiumSecurityConfig"("condominiumId");

-- CreateIndex
CREATE INDEX "CondominiumSecurityConfig_condominiumId_idx" ON "CondominiumSecurityConfig"("condominiumId");

-- AddForeignKey
ALTER TABLE "CondominiumSecurityConfig" ADD CONSTRAINT "CondominiumSecurityConfig_condominiumId_fkey" FOREIGN KEY ("condominiumId") REFERENCES "Condominium"("id") ON DELETE CASCADE ON UPDATE CASCADE;
