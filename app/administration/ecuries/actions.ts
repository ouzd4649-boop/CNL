"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";

function lire(formData: FormData, champ: string) {
  return String(formData.get(champ) || "").trim();
}

async function verifierAdmin() {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/administration/connexion");
  }

  return admin;
}

export async function creerEcurie(formData: FormData) {
  await verifierAdmin();

  const nom = lire(formData, "nom");

  if (!nom) {
    throw new Error("Le nom de l'écurie est obligatoire.");
  }

  await prisma.ecurie.create({
    data: {
      nom,
      region: lire(formData, "region") || null,
      adresse: lire(formData, "adresse") || null,
      telephone: lire(formData, "telephone") || null,
    },
  });

  revalidatePath("/administration");
  revalidatePath("/administration/ecuries");
  revalidatePath("/administration/lutteurs");

  redirect("/administration/ecuries?message=created");
}

export async function modifierEcurie(formData: FormData) {
  await verifierAdmin();

  const id = lire(formData, "id");
  const nom = lire(formData, "nom");

  if (!id || !nom) {
    throw new Error("Identifiant et nom obligatoires.");
  }

  const existante = await prisma.ecurie.findUnique({
    where: { id },
  });

  if (!existante) {
    throw new Error("Écurie introuvable.");
  }

  await prisma.ecurie.update({
    where: { id },
    data: {
      nom,
      region: lire(formData, "region") || null,
      adresse: lire(formData, "adresse") || null,
      telephone: lire(formData, "telephone") || null,
    },
  });

  revalidatePath("/administration");
  revalidatePath("/administration/ecuries");
  revalidatePath("/administration/lutteurs");

  redirect("/administration/ecuries?message=updated");
}
