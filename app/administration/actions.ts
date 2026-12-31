"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  creerClesConnexion,
  connexionBloquee,
  enregistrerEchecConnexion,
  reinitialiserEchecsConnexion,
} from "@/lib/login-rate-limit";
import {
  createAdminSession,
  clearAdminSession,
  getAdminUser,
  revokeAllAdminSessions,
} from "@/lib/admin-auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { journaliserSecurite } from "@/lib/security-audit";

export async function login(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (
    !email ||
    !password ||
    email.length > 254 ||
    password.length > 1024
  ) {
    redirect("/administration/connexion?erreur=1");
  }

  // Le contrôle IP sera activé après configuration d'un proxy de confiance.
  const { toutesLesCles } = creerClesConnexion(email, null);

  if (await connexionBloquee(toutesLesCles)) {
    await journaliserSecurite({
      identifiant: email,
      action: "CONNEXION",
      resultat: "BLOQUE",
      details: "Tentative de connexion refusée : limite de tentatives atteinte.",
    });

    redirect("/administration/connexion?erreur=1");
  }

  const user = await prisma.utilisateur.findUnique({
    where: { email },
  });

  const motDePasseValide = user
    ? await verifyPassword(password, user.motDePasse)
    : false;

  if (
    !user ||
    !user.actif ||
    user.role !== "ADMIN" ||
    !motDePasseValide
  ) {
    await enregistrerEchecConnexion(toutesLesCles);

    await journaliserSecurite({
      adminId: user?.role === "ADMIN" ? user.id : null,
      identifiant: email,
      action: "CONNEXION",
      resultat: "ECHEC",
      details: "Identifiants incorrects ou compte non autorisé.",
    });

    redirect("/administration/connexion?erreur=1");
  }

  await reinitialiserEchecsConnexion(toutesLesCles);
  await createAdminSession(user.id);

  await journaliserSecurite({
    adminId: user.id,
    identifiant: email,
    action: "CONNEXION",
    resultat: "SUCCES",
    details: "Connexion administrateur réussie.",
  });

  redirect("/administration");
}

export async function logout() {
  const admin = await getAdminUser();

  await clearAdminSession();

  if (admin) {
    await journaliserSecurite({
      adminId: admin.id,
      identifiant: admin.email,
      action: "DECONNEXION",
      resultat: "SUCCES",
      details: "Déconnexion de la session courante.",
    });
  }

  redirect("/administration/connexion");
}


export async function logoutAllSessions() {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/administration/connexion");
  }

  await revokeAllAdminSessions(admin.id);
  await clearAdminSession();

  await journaliserSecurite({
    adminId: admin.id,
    identifiant: admin.email,
    action: "DECONNEXION_GLOBALE",
    resultat: "SUCCES",
    details: "Toutes les sessions administrateur ont été révoquées.",
  });

  redirect("/administration/connexion?message=sessions_revoked");
}


export async function changerMotDePasse(formData: FormData) {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/administration/connexion");
  }

  const motDePasseActuel = String(
    formData.get("motDePasseActuel") || ""
  );

  const nouveauMotDePasse = String(
    formData.get("nouveauMotDePasse") || ""
  );

  const confirmation = String(
    formData.get("confirmation") || ""
  );

  if (
    !motDePasseActuel ||
    !nouveauMotDePasse ||
    !confirmation ||
    motDePasseActuel.length > 256 ||
    nouveauMotDePasse.length > 256 ||
    confirmation.length > 256
  ) {
    redirect("/administration/securite?message=invalid_fields");
  }

  if (nouveauMotDePasse.length < 12) {
    redirect("/administration/securite?message=weak_password");
  }

  if (nouveauMotDePasse !== confirmation) {
    redirect("/administration/securite?message=password_mismatch");
  }

  if (nouveauMotDePasse === motDePasseActuel) {
    redirect("/administration/securite?message=same_password");
  }

  const compte = await prisma.utilisateur.findUnique({
    where: { id: admin.id },
    select: {
      motDePasse: true,
      actif: true,
      role: true,
    },
  });

  if (
    !compte ||
    !compte.actif ||
    compte.role !== "ADMIN"
  ) {
    redirect("/administration/connexion");
  }

  const ancienMotDePasseValide = await verifyPassword(
    motDePasseActuel,
    compte.motDePasse
  );

  if (!ancienMotDePasseValide) {
    await journaliserSecurite({
      adminId: admin.id,
      identifiant: admin.email,
      action: "CHANGEMENT_MOT_DE_PASSE",
      resultat: "ECHEC",
      details: "Vérification de l'ancien mot de passe échouée.",
    });

    redirect("/administration/securite?message=current_password_invalid");
  }

  const nouveauHash = await hashPassword(nouveauMotDePasse);

  const modificationEffectuee = await prisma.$transaction(async (tx) => {
    const resultat = await tx.utilisateur.updateMany({
      where: {
        id: admin.id,
        motDePasse: compte.motDePasse,
        actif: true,
        role: "ADMIN",
      },
      data: {
        motDePasse: nouveauHash,
      },
    });

    if (resultat.count !== 1) {
      return false;
    }

    await tx.adminSession.updateMany({
      where: {
        userId: admin.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return true;
  });

  if (!modificationEffectuee) {
    redirect("/administration/securite?message=retry");
  }

  await journaliserSecurite({
    adminId: admin.id,
    identifiant: admin.email,
    action: "CHANGEMENT_MOT_DE_PASSE",
    resultat: "SUCCES",
    details: "Mot de passe modifié et anciennes sessions révoquées.",
  });

  await clearAdminSession();

  redirect("/administration/connexion?message=password_changed");
}
