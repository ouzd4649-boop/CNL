"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";

function lire(formData: FormData, champ: string) {
  return String(formData.get(champ) || "").trim();
}

function lireStatut(formData: FormData) {
  const statut = lire(formData, "statut");
  const autorises = ["A_CONFIRMER", "A_VERIFIER", "VALIDE", "CONTESTE"];

  return autorises.includes(statut) ? statut : "A_CONFIRMER";
}

function lirePoids(formData: FormData): number | null {
  const valeur = lire(formData, "poids").replace(",", ".");

  if (!valeur) return null;

  const poids = Number(valeur);

  if (!Number.isFinite(poids) || poids <= 0 || poids > 300) {
    throw new Error("Poids invalide.");
  }

  return poids;
}

function instantane(lutteur: {
  nom: string;
  prenom: string | null;
  surnom: string | null;
  region: string | null;
  poids: number | null;
  photo: string | null;
  source: string | null;
  ecurieId: string | null;
  statut: string;
  verification: boolean;
}) {
  return {
    nom: lutteur.nom,
    prenom: lutteur.prenom,
    surnom: lutteur.surnom,
    region: lutteur.region,
    poids: lutteur.poids,
    photo: lutteur.photo,
    source: lutteur.source,
    ecurieId: lutteur.ecurieId,
    statut: lutteur.statut,
    verification: lutteur.verification,
  };
}

export async function creerLutteur(formData: FormData) {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const nom = lire(formData, "nom");

  if (!nom) {
    throw new Error("Le nom du lutteur est obligatoire.");
  }

  const statut = lireStatut(formData);
  const ecurieId = lire(formData, "ecurieId") || null;

  if (ecurieId) {
    const ecurie = await prisma.ecurie.findUnique({
      where: { id: ecurieId },
    });

    if (!ecurie) {
      throw new Error("Écurie introuvable.");
    }
  }

  const donnees = {
    nom,
    prenom: lire(formData, "prenom") || null,
    surnom: lire(formData, "surnom") || null,
    region: lire(formData, "region") || null,
    poids: lirePoids(formData),
    photo: lire(formData, "photo") || null,
    source: lire(formData, "source") || null,
    ecurieId,
    statut,
    verification: statut === "VALIDE",
  };

  const nouveau = await prisma.$transaction(async (tx) => {
    const lutteur = await tx.lutteur.create({
      data: donnees,
    });

    await tx.historiqueLutteur.create({
      data: {
        lutteurId: lutteur.id,
        administrateurId: admin.id,
        action: "CREATION",
        avant: null,
        apres: JSON.stringify(instantane(lutteur)),
      },
    });

    return lutteur;
  });

  revalidatePath("/");
  revalidatePath("/administration");
  revalidatePath("/administration/lutteurs");
  revalidatePath(`/lutteurs/${nouveau.id}`);

  redirect("/administration/lutteurs?message=created");
}

export async function modifierLutteur(formData: FormData) {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const id = lire(formData, "id");
  const nom = lire(formData, "nom");

  if (!id || !nom) {
    throw new Error("Identifiant et nom obligatoires.");
  }

  const statut = lireStatut(formData);
  const ecurieId = lire(formData, "ecurieId") || null;

  const donnees = {
    nom,
    prenom: lire(formData, "prenom") || null,
    surnom: lire(formData, "surnom") || null,
    region: lire(formData, "region") || null,
    poids: lirePoids(formData),
    photo: lire(formData, "photo") || null,
    source: lire(formData, "source") || null,
    ecurieId,
    statut,
    verification: statut === "VALIDE",
  };

  await prisma.$transaction(async (tx) => {
    const existant = await tx.lutteur.findUnique({
      where: { id },
    });

    if (!existant) {
      throw new Error("Fiche introuvable.");
    }

    if (ecurieId) {
      const ecurie = await tx.ecurie.findUnique({
        where: { id: ecurieId },
      });

      if (!ecurie) {
        throw new Error("Écurie introuvable.");
      }
    }

    const avant = instantane(existant);

    const modifie = await tx.lutteur.update({
      where: { id },
      data: donnees,
    });

    await tx.historiqueLutteur.create({
      data: {
        lutteurId: id,
        administrateurId: admin.id,
        action: "MODIFICATION",
        avant: JSON.stringify(avant),
        apres: JSON.stringify(instantane(modifie)),
      },
    });
  });

  revalidatePath("/");
  revalidatePath("/administration");
  revalidatePath("/administration/lutteurs");
  revalidatePath(`/lutteurs/${id}`);

  redirect("/administration/lutteurs?message=updated");
}


export async function transfererLutteur(formData: FormData) {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const id = lire(formData, "id");
  const ecurieId = lire(formData, "ecurieId") || null;

  if (!id) {
    throw new Error("Identifiant du lutteur obligatoire.");
  }

  const transfertEffectue = await prisma.$transaction(async (tx) => {
    const existant = await tx.lutteur.findUnique({
      where: { id },
      include: {
        ecurie: {
          select: { nom: true },
        },
      },
    });

    if (!existant) {
      throw new Error("Fiche du lutteur introuvable.");
    }

    const nouvelleEcurie = ecurieId
      ? await tx.ecurie.findUnique({
          where: { id: ecurieId },
          select: { id: true, nom: true },
        })
      : null;

    if (ecurieId && !nouvelleEcurie) {
      throw new Error("Nouvelle écurie introuvable.");
    }

    if (existant.ecurieId === ecurieId) {
      return false;
    }

    await tx.lutteur.update({
      where: { id },
      data: { ecurieId },
    });

    await tx.historiqueLutteur.create({
      data: {
        lutteurId: id,
        administrateurId: admin.id,
        action: "TRANSFERT_ECURIE",
        avant: JSON.stringify({
          ecurie: existant.ecurie?.nom ?? "Sans écurie",
        }),
        apres: JSON.stringify({
          ecurie: nouvelleEcurie?.nom ?? "Sans écurie",
        }),
      },
    });

    return true;
  });

  if (!transfertEffectue) {
    redirect("/administration/lutteurs?message=already_assigned");
  }

  revalidatePath("/");
  revalidatePath("/administration");
  revalidatePath("/administration/lutteurs");
  revalidatePath("/administration/ecuries");
  revalidatePath("/administration/historique");
  revalidatePath(`/lutteurs/${id}`);

  redirect("/administration/lutteurs?message=transferred");
}
