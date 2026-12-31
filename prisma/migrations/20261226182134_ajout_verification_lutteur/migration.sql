-- AlterTable
ALTER TABLE "Lutteur" ADD COLUMN     "source" TEXT,
ADD COLUMN     "statut" TEXT NOT NULL DEFAULT 'A_CONFIRMER',
ADD COLUMN     "verification" BOOLEAN NOT NULL DEFAULT false;
