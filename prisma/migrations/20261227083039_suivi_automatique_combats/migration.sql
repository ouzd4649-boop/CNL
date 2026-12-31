-- AlterTable
ALTER TABLE "Combat" ADD COLUMN     "dateAnnonce" TIMESTAMP(3),
ADD COLUMN     "derniereVerification" TIMESTAMP(3),
ADD COLUMN     "diffuseur" TEXT,
ADD COLUMN     "evenement" TEXT,
ADD COLUMN     "promoteur" TEXT,
ADD COLUMN     "resultatValide" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sourceNom" TEXT,
ADD COLUMN     "sourceUrl" TEXT,
ADD COLUMN     "statut" TEXT NOT NULL DEFAULT 'PROGRAMME';
