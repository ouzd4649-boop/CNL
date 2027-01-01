import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";
import { creerEcurie, modifierEcurie } from "./actions";

export const instant = false;

export default async function GestionEcuries({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/administration/connexion");
  }

  const [{ message }, ecuries] = await Promise.all([
    searchParams,
    prisma.ecurie.findMany({
      orderBy: { nom: "asc" },
      include: {
        lutteurs: {
          select: {
            id: true,
            nom: true,
          },
          orderBy: { nom: "asc" },
        },
      },
    }),
  ]);

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">
      <header className="bg-[#123b30] p-6 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-black text-[#dfbd62]">CNLS</p>
            <p className="text-xs tracking-widest">
              ADMINISTRATION DES ÉCURIES
            </p>
          </div>

          <Link
            href="/administration"
            className="rounded-lg border border-[#dfbd62] px-4 py-3 text-sm font-bold text-[#dfbd62]"
          >
            Tableau de bord
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl space-y-8 px-5 py-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#987321]">
            Gestion du CNLS
          </p>
          <h1 className="mt-2 text-3xl font-black">
            Gestion des écuries
          </h1>
          <p className="mt-2 text-gray-600">
            Créer, modifier et consulter les écuries et leurs lutteurs.
          </p>
        </div>

        {message === "created" && (
          <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
            L'écurie a été créée avec succès.
          </p>
        )}

        {message === "updated" && (
          <p className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800">
            Les informations de l'écurie ont été mises à jour.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-3xl font-black text-[#a17b29]">
              {ecuries.length}
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-600">
              Écuries enregistrées
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-3xl font-black text-[#a17b29]">
              {ecuries.reduce(
                (total, ecurie) => total + ecurie.lutteurs.length,
                0
              )}
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-600">
              Rattachements lutteurs-écuries
            </p>
          </div>
        </div>

        <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black">Ajouter une écurie</h2>
          <p className="mt-1 text-sm text-gray-500">
            Renseigne les informations de la nouvelle écurie.
          </p>

          <form action={creerEcurie} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold">
              Nom de l'écurie *
              <input
                name="nom"
                required
                maxLength={100}
                placeholder="Exemple : Écurie de Dakar"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Région
              <input
                name="region"
                placeholder="Exemple : Dakar"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Adresse
              <input
                name="adresse"
                placeholder="Adresse de l'écurie"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Téléphone
              <input
                name="telephone"
                type="tel"
                placeholder="Numéro de contact"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-[#123b30] px-6 py-3 text-sm font-bold text-white hover:bg-[#1b5342]"
              >
                Créer l'écurie
              </button>
            </div>
          </form>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black">
              Écuries enregistrées
            </h2>
            <Link
              href="/administration/lutteurs"
              className="text-sm font-bold text-[#987321] hover:underline"
            >
              Gestion des lutteurs →
            </Link>
          </div>

          {ecuries.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
              Aucune écurie enregistrée.
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {ecuries.map((ecurie) => (
                <article
                  key={ecurie.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-black">
                        {ecurie.nom}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {ecurie.lutteurs.length} lutteur(s) rattaché(s)
                      </p>
                    </div>

                    <span className="rounded-full bg-[#f4edda] px-3 py-1 text-xs font-bold text-[#80621f]">
                      Écurie
                    </span>
                  </div>

                  <div className="mt-4 rounded-lg bg-gray-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                      Membres enregistrés
                    </p>

                    {ecurie.lutteurs.length === 0 ? (
                      <p className="mt-2 text-sm text-gray-500">
                        Aucun lutteur rattaché.
                      </p>
                    ) : (
                      <>
                        <ul className="mt-2 space-y-1">
                          {ecurie.lutteurs.slice(0, 8).map((lutteur) => (
                            <li
                              key={lutteur.id}
                              className="text-sm text-gray-700"
                            >
                              • {lutteur.nom}
                            </li>
                          ))}
                        </ul>

                        {ecurie.lutteurs.length > 8 && (
                          <p className="mt-2 text-xs font-semibold text-gray-500">
                            Et {ecurie.lutteurs.length - 8} autre(s) lutteur(s).
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <details className="mt-5">
                    <summary className="cursor-pointer text-sm font-bold text-[#987321] hover:underline">
                      Modifier les informations
                    </summary>

                    <form
                      action={modifierEcurie}
                      className="mt-4 grid gap-4"
                    >
                      <input
                        type="hidden"
                        name="id"
                        value={ecurie.id}
                      />

                      <label className="text-sm font-semibold">
                        Nom de l'écurie *
                        <input
                          name="nom"
                          required
                          maxLength={100}
                          defaultValue={ecurie.nom}
                          className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold">
                        Région
                        <input
                          name="region"
                          defaultValue={ecurie.region ?? ""}
                          className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold">
                        Adresse
                        <input
                          name="adresse"
                          defaultValue={ecurie.adresse ?? ""}
                          className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                        />
                      </label>

                      <label className="text-sm font-semibold">
                        Téléphone
                        <input
                          name="telephone"
                          type="tel"
                          defaultValue={ecurie.telephone ?? ""}
                          className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
                        />
                      </label>

                      <button
                        type="submit"
                        className="rounded-lg bg-[#123b30] px-5 py-3 text-sm font-bold text-white hover:bg-[#1b5342]"
                      >
                        Enregistrer les modifications
                      </button>
                    </form>
                  </details>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="text-xs text-gray-500">
          Connecté en tant que {admin.nom} · Rôle : {admin.role}
        </p>
      </section>
    </main>
  );
}
