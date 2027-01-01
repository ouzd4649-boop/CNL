import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";
import { logout, logoutAllSessions } from "./actions";

export const instant = false;

export default async function Administration() {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const [lutteurs, ecuries, combats, aVerifier, historiques] =
    await Promise.all([
      prisma.lutteur.count(),
      prisma.ecurie.count(),
      prisma.combat.count(),
      prisma.lutteur.count({
        where: {
          OR: [
            { verification: false },
            { statut: "A_CONFIRMER" },
          ],
        },
      }),
      prisma.historiqueLutteur.count(),
    ]);

  const cartes = [
    {
      icone: "♟",
      titre: "Gestion des lutteurs",
      description: "Ajouter, modifier et vérifier les profils.",
      lien: "/administration/lutteurs",
      action: "Ouvrir la gestion →",
    },
    {
      icone: "🏠",
      titre: "Gestion des écuries",
      description: "Créer les écuries et rattacher les lutteurs.",
      lien: "/administration/ecuries",
      action: "Ouvrir la gestion →",
    },
    {
      icone: "⚔",
      titre: "Gestion des combats",
      description: "Enregistrer les combats et leurs résultats.",
      lien: "/administration/combats",
      action: "Ouvrir la gestion →",
    },
    {
      icone: "📋",
      titre: "Historique des modifications",
      description: "Consulter les créations, modifications et administrateurs responsables.",
      lien: "/administration/historique",
      action: "Consulter l'historique →",
      compteur: historiques,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">
      <header className="bg-[#123b30] p-6 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-black text-[#dfbd62]">CNLS</p>
            <p className="text-xs tracking-widest">ESPACE ADMINISTRATION</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/administration/securite"
              className="rounded-lg border border-white/40 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Sécurité du compte
            </Link>

            <Link
              href="/administration/securite/journal"
              className="rounded-lg border border-white/40 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Journal de sécurité
            </Link>

            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-[#dfbd62] px-4 py-3 text-sm font-bold text-[#dfbd62]"
              >
                Déconnexion
              </button>
            </form>

            <form action={logoutAllSessions}>
              <button
                type="submit"
                className="rounded-lg border border-red-300 px-4 py-3 text-sm font-bold text-red-200 hover:bg-red-900"
              >
                Déconnecter tous les appareils
              </button>
            </form>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-10">
        <p className="text-sm text-gray-500">
          Bienvenue, {admin.nom}
        </p>

        <h1 className="mt-1 text-3xl font-black">
          Tableau de bord
        </h1>

        <p className="mt-2 text-gray-600">
          Gestion des données officielles du Classement National des Lutteurs Sénégalais.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            [String(lutteurs), "Lutteurs"],
            [String(ecuries), "Écuries"],
            [String(combats), "Combats enregistrés"],
            [String(aVerifier), "Fiches à vérifier"],
          ].map(([nombre, titre]) => (
            <div key={titre} className="rounded-xl bg-white p-5 shadow-sm">
              <p className="text-3xl font-black text-[#a17b29]">
                {nombre}
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-600">
                {titre}
              </p>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-black">
          Gestion du CNLS
        </h2>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cartes.map((carte) => (
            <div
              key={carte.titre}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <p className="text-3xl">{carte.icone}</p>

              <h3 className="mt-3 font-black">
                {carte.titre}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {carte.description}
              </p>

              {carte.compteur !== undefined && (
                <p className="mt-3 text-sm font-bold text-[#a17b29]">
                  {carte.compteur} opération(s) enregistrée(s)
                </p>
              )}

              {carte.lien ? (
                <Link
                  href={carte.lien}
                  className="mt-4 inline-block text-xs font-bold text-[#987321] hover:underline"
                >
                  {carte.action}
                </Link>
              ) : (
                <p className="mt-4 text-xs font-bold text-gray-400">
                  {carte.action}
                </p>
              )}
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs text-gray-500">
          Connecté en tant que {admin.email} · Rôle : {admin.role}
        </p>
      </section>
    </main>
  );
}
