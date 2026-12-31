-- CreateTable
CREATE TABLE "JournalSecurite" (
    "id" TEXT NOT NULL,
    "adminId" TEXT,
    "identifiantHash" TEXT,
    "action" TEXT NOT NULL,
    "resultat" TEXT NOT NULL,
    "details" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JournalSecurite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "JournalSecurite_adminId_createdAt_idx" ON "JournalSecurite"("adminId", "createdAt");

-- CreateIndex
CREATE INDEX "JournalSecurite_action_createdAt_idx" ON "JournalSecurite"("action", "createdAt");

-- CreateIndex
CREATE INDEX "JournalSecurite_createdAt_idx" ON "JournalSecurite"("createdAt");

-- AddForeignKey
ALTER TABLE "JournalSecurite" ADD CONSTRAINT "JournalSecurite_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Utilisateur"("id") ON DELETE SET NULL ON UPDATE CASCADE;
