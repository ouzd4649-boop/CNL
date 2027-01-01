import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";

export const instant = false;

const libellesAction: Record<string, string> = {
  CONNEXION: "Connexion",
  DECONNEXION: "Déconnexion",
  DECONNEXION_GLOBALE: "Déconnexion de tous les appareils",
  CHANGEMENT_MOT_DE_PASSE: "Changement du mot de passe",
  ACCES_ADMIN_REFUSE: "Accès administrateur refusé",
};

const libellesResultat: Record<string, string> = {
  SUCCES: "Réussi",
  ECHEC: "Échec",
  BLOQUE: "Bloqué",
};

function couleurResultat(resultat: string) {
  if (resultat === "SUCCES") {
    return "bg-green-100 text-green-800";
  }

  if (resultat === "BLOQUE") {
    return "bg-amber-100 text-amber-800";
  }

  return "bg-red-100 text-red-800";
}

export default async function JournalSecurite() {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const [evenements, total] = await Promise.all([
    prisma.journalSecurite.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        administrateur: {
          select: {
            nom: true,
            email: true,
          },
        },
      },
    }),
    prisma.journalSecurite.count(),
  ]);

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">
      <header className="bg-[#123b30] p-6 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-black text-[#dfbd62]">CNLS</p>
            <p className="text-xs tracking-widest">JOURNAL DE SÉCURITÉ</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/administration/securite"
              className="rounded-lg border border-[#dfbd62] px-4 py-3 text-sm font-bold text-[#dfbd62]"
            >
              Sécurité du compte
            </Link>

            <Link
              href="/administration"
              className="rounded-lg border border-white/40 px-4 py-3 text-sm font-bold text-white"
            >
              Tableau de bord
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl space-y-6 px-5 py-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#987321]">
            Surveillance des accès
          </p>

          <h1 className="mt-2 text-3xl font-black">
            Journal de sécurité
          </h1>

          <p className="mt-2 text-gray-600">
            Historique des connexions, déconnexions et opérations sensibles du compte administrateur.
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">
            Événements enregistrés
          </p>
          <p className="mt-1 text-3xl font-black text-[#a17b29]">
            {total}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Affichage des 200 événements les plus récents au maximum.
          </p>
        </div>

        {evenements.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <h2 className="text-lg font-bold">
              Aucun événement enregistré
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Les prochaines opérations de sécurité apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {evenements.map((evenement) => (
              <article
                key={evenement.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-black">
                      {libellesAction[evenement.action] || evenement.action}
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      {evenement.createdAt.toLocaleString("fr-FR", {
                        dateStyle: "long",
                        timeStyle: "short",
                        timeZone: "Africa/Dakar",
                      })}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${couleurResultat(evenement.resultat)}`}
                  >
                    {libellesResultat[evenement.resultat] || evenement.resultat}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Administrateur
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {evenement.administrateur
                        ? evenement.administrateur.nom
                        : "Compte non identifié"}
                    </p>
                    {evenement.administrateur && (
                      <p className="text-xs text-gray-500">
                        {evenement.administrateur.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase text-gray-400">
                      Identifiant associé
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      {evenement.identifiantHash
                        ? "Empreinte cryptographique enregistrée — identifiant masqué"
                        : "Non renseigné"}
                    </p>
                  </div>
                </div>

                {evenement.details && (
                  <p className="mt-4 border-t border-gray-100 pt-3 text-sm text-gray-600">
                    {evenement.details}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        <p className="text-xs text-gray-500">
          Connecté en tant que {admin.email} · Journal réservé aux administrateurs.
        </p>
      </section>
    </main>
  );
}
