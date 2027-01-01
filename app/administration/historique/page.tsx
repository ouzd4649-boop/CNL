import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";

export const instant = false;

type Valeurs = Record<string, string | number | boolean | null>;

const libelles: Record<string, string> = {
  nom: "Nom",
  prenom: "Prénom",
  surnom: "Surnom",
  region: "Région",
  poids: "Poids",
  photo: "Photo",
  source: "Source",
  ecurieId: "Écurie",
  statut: "Statut",
  verification: "Identité vérifiée",
};

function lireSnapshot(json: string | null): Valeurs | null {
  if (!json) return null;

  try {
    const valeur: unknown = JSON.parse(json);

    if (
      typeof valeur !== "object" ||
      valeur === null ||
      Array.isArray(valeur)
    ) {
      return null;
    }

    return valeur as Valeurs;
  } catch {
    return null;
  }
}

function afficherValeur(valeur: Valeurs[string] | undefined): string {
  if (valeur === null || valeur === undefined || valeur === "") {
    return "Non renseigné";
  }

  if (typeof valeur === "boolean") {
    return valeur ? "Oui" : "Non";
  }

  return String(valeur);
}

export default async function HistoriqueAdministration() {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/administration/connexion");
  }

  const historiques = await prisma.historiqueLutteur.findMany({
    orderBy: {
      createdAt: "desc",
    },
    take: 200,
    include: {
      lutteur: {
        select: {
          id: true,
          nom: true,
        },
      },
      administrateur: {
        select: {
          nom: true,
        },
      },
    },
  });

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-yellow-600">
            Administration CNLS
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Historique des modifications
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Les 200 dernières opérations enregistrées sur les fiches des lutteurs.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/administration"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Tableau de bord
          </Link>
          <Link
            href="/administration/lutteurs"
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700"
          >
            Gestion des lutteurs
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-600">Opérations enregistrées</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">
          {historiques.length}
        </p>
      </div>

      {historiques.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Aucun historique pour le moment
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Les prochaines créations et modifications de fiches apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {historiques.map((historique) => {
            const avant = lireSnapshot(historique.avant);
            const apres = lireSnapshot(historique.apres);

            const champs = Array.from(
              new Set([
                ...Object.keys(avant ?? {}),
                ...Object.keys(apres ?? {}),
              ])
            ).filter(
              (champ) => avant?.[champ] !== apres?.[champ]
            );

            return (
              <article
                key={historique.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/lutteurs/${historique.lutteur.id}`}
                      className="text-lg font-bold text-gray-900 hover:text-yellow-700"
                    >
                      {historique.lutteur.nom}
                    </Link>
                    <p className="mt-1 text-sm text-gray-600">
                      Par : {historique.administrateur.nom}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {historique.createdAt.toLocaleString("fr-FR", {
                        dateStyle: "long",
                        timeStyle: "short",
                        timeZone: "Africa/Dakar",
                      })}
                    </p>
                  </div>

                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-800">
                    {historique.action === "CREATION" ? "CRÉATION" : historique.action === "TRANSFERT_ECURIE" ? "TRANSFERT D'ÉCURIE" : "MODIFICATION"}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {champs.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      Aucun détail de changement disponible.
                    </p>
                  ) : (
                    champs.map((champ) => (
                      <div
                        key={champ}
                        className="grid gap-2 border-t border-gray-100 pt-3 md:grid-cols-3"
                      >
                        <p className="text-sm font-semibold text-gray-700">
                          {libelles[champ] ?? champ}
                        </p>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase text-gray-400">
                            Avant
                          </p>
                          <p className="break-all text-sm text-gray-600">
                            {afficherValeur(avant?.[champ])}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase text-gray-400">
                            Après
                          </p>
                          <p className="break-all text-sm font-semibold text-gray-900">
                            {afficherValeur(apres?.[champ])}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
