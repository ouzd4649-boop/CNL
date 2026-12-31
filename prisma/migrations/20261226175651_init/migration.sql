-- CreateTable
CREATE TABLE "Lutteur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT,
    "surnom" TEXT,
    "region" TEXT,
    "poids" DOUBLE PRECISION,
    "photo" TEXT,
    "points" INTEGER NOT NULL DEFAULT 0,
    "ecurieId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lutteur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Combat" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "lieu" TEXT,
    "lutteur1Id" TEXT NOT NULL,
    "lutteur2Id" TEXT NOT NULL,
    "vainqueurId" TEXT,
    "resultat" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Combat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ecurie" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "region" TEXT,
    "adresse" TEXT,
    "telephone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Ecurie_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "motDePasse" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'UTILISATEUR',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_email_key" ON "Utilisateur"("email");

-- AddForeignKey
ALTER TABLE "Lutteur" ADD CONSTRAINT "Lutteur_ecurieId_fkey" FOREIGN KEY ("ecurieId") REFERENCES "Ecurie"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Combat" ADD CONSTRAINT "Combat_lutteur1Id_fkey" FOREIGN KEY ("lutteur1Id") REFERENCES "Lutteur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Combat" ADD CONSTRAINT "Combat_lutteur2Id_fkey" FOREIGN KEY ("lutteur2Id") REFERENCES "Lutteur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Combat" ADD CONSTRAINT "Combat_vainqueurId_fkey" FOREIGN KEY ("vainqueurId") REFERENCES "Lutteur"("id") ON DELETE SET NULL ON UPDATE CASCADE;
