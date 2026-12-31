/*
  Warnings:

  - A unique constraint covering the columns `[nom]` on the table `Lutteur` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE "HistoriqueLutteur" (
    "id" TEXT NOT NULL,
    "lutteurId" TEXT NOT NULL,
    "administrateurId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "avant" TEXT,
    "apres" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HistoriqueLutteur_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HistoriqueLutteur_lutteurId_idx" ON "HistoriqueLutteur"("lutteurId");

-- CreateIndex
CREATE INDEX "HistoriqueLutteur_administrateurId_idx" ON "HistoriqueLutteur"("administrateurId");

-- CreateIndex
CREATE INDEX "HistoriqueLutteur_createdAt_idx" ON "HistoriqueLutteur"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Lutteur_nom_key" ON "Lutteur"("nom");

-- AddForeignKey
ALTER TABLE "HistoriqueLutteur" ADD CONSTRAINT "HistoriqueLutteur_lutteurId_fkey" FOREIGN KEY ("lutteurId") REFERENCES "Lutteur"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoriqueLutteur" ADD CONSTRAINT "HistoriqueLutteur_administrateurId_fkey" FOREIGN KEY ("administrateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
