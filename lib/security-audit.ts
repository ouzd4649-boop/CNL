import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

type ActionSecurite =
  | "CONNEXION"
  | "DECONNEXION"
  | "DECONNEXION_GLOBALE"
  | "CHANGEMENT_MOT_DE_PASSE"
  | "ACCES_ADMIN_REFUSE";

type ResultatSecurite = "SUCCES" | "ECHEC" | "BLOQUE";

type EvenementSecurite = {
  adminId?: string | null;
  identifiant?: string | null;
  action: ActionSecurite;
  resultat: ResultatSecurite;
  details?: string | null;
};

function empreinteIdentifiant(identifiant: string) {
  const secret = process.env.CNL_SESSION_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("CNL_SESSION_SECRET absent ou invalide.");
  }

  return createHmac("sha256", secret)
    .update("cnl-security-identifier:v1:")
    .update(identifiant.trim().toLowerCase())
    .digest("hex");
}

export async function journaliserSecurite(
  evenement: EvenementSecurite
) {
  try {
    const identifiantHash = evenement.identifiant
      ? empreinteIdentifiant(evenement.identifiant)
      : null;

    if (
      evenement.action === "CONNEXION" &&
      evenement.resultat === "BLOQUE" &&
      identifiantHash
    ) {
      const depuis = new Date(Date.now() - 15 * 60 * 1000);

      const blocageDejaJournalise = await prisma.journalSecurite.findFirst({
        where: {
          action: "CONNEXION",
          resultat: "BLOQUE",
          identifiantHash,
          createdAt: { gte: depuis },
        },
        select: { id: true },
      });

      if (blocageDejaJournalise) return;
    }

    await prisma.journalSecurite.create({
      data: {
        adminId: evenement.adminId ?? null,
        identifiantHash,
        action: evenement.action,
        resultat: evenement.resultat,
        details: evenement.details ?? null,
      },
    });
  } catch {
    console.error("[CNL] Impossible d'enregistrer un événement de sécurité.");
  }
}
