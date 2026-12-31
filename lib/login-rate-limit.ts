import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";

const FENETRE_MS = 15 * 60 * 1000;
const BLOCAGE_MS = 15 * 60 * 1000;

function hacher(valeur: string) {
  const secret = process.env.CNL_SESSION_SECRET;

  if (!secret || secret.length < 64) {
    throw new Error("CNL_SESSION_SECRET absent ou invalide.");
  }

  return createHmac("sha256", secret)
    .update("cnl-login-rate-limit:v1:")
    .update(valeur)
    .digest("hex");
}

export function creerClesConnexion(email: string, ip: string | null) {
  const emailKey = `email:${hacher(email)}`;
  const ipKey = ip ? `ip:${hacher(ip)}` : null;

  return {
    emailKey,
    toutesLesCles: ipKey ? [emailKey, ipKey] : [emailKey],
  };
}

export async function connexionBloquee(cles: string[]) {
  const maintenant = new Date();

  const blocages = await prisma.loginRateLimit.findMany({
    where: {
      key: { in: cles },
      blockedUntil: { gt: maintenant },
    },
    select: { key: true },
  });

  return blocages.length > 0;
}

export async function enregistrerEchecConnexion(cles: string[]) {
  for (const cle of cles) {
    const maintenant = new Date();
    const debutFenetre = new Date(maintenant.getTime() - FENETRE_MS);
    const finBlocage = new Date(maintenant.getTime() + BLOCAGE_MS);
    const maximum = cle.startsWith("email:") ? 5 : 30;

    await prisma.$executeRaw`
      INSERT INTO "LoginRateLimit"
        ("key", "attempts", "windowStart", "blockedUntil", "updatedAt")
      VALUES
        (${cle}, 1, ${maintenant}, NULL, ${maintenant})
      ON CONFLICT ("key") DO UPDATE SET
        "attempts" = CASE
          WHEN "LoginRateLimit"."windowStart" <= ${debutFenetre}
            THEN 1
          ELSE "LoginRateLimit"."attempts" + 1
        END,
        "windowStart" = CASE
          WHEN "LoginRateLimit"."windowStart" <= ${debutFenetre}
            THEN ${maintenant}
          ELSE "LoginRateLimit"."windowStart"
        END,
        "blockedUntil" = CASE
          WHEN (
            CASE
              WHEN "LoginRateLimit"."windowStart" <= ${debutFenetre}
                THEN 1
              ELSE "LoginRateLimit"."attempts" + 1
            END
          ) >= ${maximum}
            THEN ${finBlocage}
          WHEN "LoginRateLimit"."windowStart" <= ${debutFenetre}
            THEN NULL
          ELSE "LoginRateLimit"."blockedUntil"
        END,
        "updatedAt" = ${maintenant}
    `;
  }

  const ancienneDate = new Date(Date.now() - 24 * 60 * 60 * 1000);

  await prisma.loginRateLimit.deleteMany({
    where: {
      updatedAt: { lt: ancienneDate },
      OR: [
        { blockedUntil: null },
        { blockedUntil: { lte: new Date() } },
      ],
    },
  });
}

export async function reinitialiserEchecsConnexion(cles: string[]) {
  await prisma.loginRateLimit.deleteMany({
    where: { key: { in: cles } },
  });
}
