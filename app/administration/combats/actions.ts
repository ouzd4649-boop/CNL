"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";

function lire(formData: FormData, champ: string) {
  return String(formData.get(champ) || "").trim();
}

export async function creerCombat(formData: FormData) {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const dateTexte = lire(formData, "date");
  const lieu = lire(formData, "lieu");
  const lutteur1Id = lire(formData, "lutteur1Id");
  const lutteur2Id = lire(formData, "lutteur2Id");
  const vainqueurId = lire(formData, "vainqueurId") || null;
  const resultat = lire(formData, "resultat");
  const evenement = lire(formData, "evenement");
  const promoteur = lire(formData, "promoteur");
  const diffuseur = lire(formData, "diffuseur");
  const sourceNom = lire(formData, "sourceNom");
  const sourceUrl = lire(formData, "sourceUrl");
  const statutSaisi = lire(formData, "statut") || "PROGRAMME";

  const statutsAutorises = [
    "PROGRAMME",
    "CONFIRME",
    "EN_DIRECT",
    "TERMINE",
    "REPORTE",
    "ANNULE",
  ];

  if (!statutsAutorises.includes(statutSaisi)) {
    redirect("/administration/combats?message=invalid_status");
  }

  if (!dateTexte || !lutteur1Id || !lutteur2Id) {
    redirect("/administration/combats?message=missing");
  }

  const date = new Date(dateTexte);

  if (Number.isNaN(date.getTime())) {
    redirect("/administration/combats?message=invalid_date");
  }

  if (lutteur1Id === lutteur2Id) {
    redirect("/administration/combats?message=same_wrestler");
  }

  if (
    vainqueurId &&
    vainqueurId !== lutteur1Id &&
    vainqueurId !== lutteur2Id
  ) {
    redirect("/administration/combats?message=invalid_winner");
  }

  const participants = await prisma.lutteur.findMany({
    where: {
      id: { in: [lutteur1Id, lutteur2Id] },
    },
    select: { id: true },
  });

  if (participants.length !== 2) {
    redirect("/administration/combats?message=unknown_wrestler");
  }

  await prisma.combat.create({
    data: {
      date,
      lieu: lieu || null,
      lutteur1Id,
      lutteur2Id,
      vainqueurId,
      resultat: resultat || null,
      evenement: evenement || null,
      promoteur: promoteur || null,
      diffuseur: diffuseur || null,
      sourceNom: sourceNom || null,
      sourceUrl: sourceUrl || null,
      statut: statutSaisi,
      resultatValide: false,
    },
  });

  revalidatePath("/administration");
  revalidatePath("/administration/combats");
  revalidatePath("/");

  redirect("/administration/combats?message=created");
}
