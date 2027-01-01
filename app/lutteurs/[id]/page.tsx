import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const instant = false;

function nomComplet(l: { prenom: string | null; nom: string }) {
  return l.prenom ? `${l.prenom} ${l.nom}` : l.nom;
}

function dateFr(date: Date) {
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Dakar",
  });
}

function ecurieHistorique(snapshot: string | null) {
  if (!snapshot) return null;
  try {
    const data = JSON.parse(snapshot);
    return typeof data.ecurie === "string" ? data.ecurie : null;
  } catch {
    return null;
  }
}

export default async function ProfilLutteur({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const lutteur = await prisma.lutteur.findUnique({
    where: { id },
    include: {
      ecurie: true,
      combatsCommeLutteur1: {
        where: { resultatValide: true },
        include: { lutteur2: true },
      },
      combatsCommeLutteur2: {
        where: { resultatValide: true },
        include: { lutteur1: true },
      },
    },
  });

  if (!lutteur) notFound();

  const historiques = await prisma.historiqueLutteur.findMany({
    where: { lutteurId: id },
    orderBy: { createdAt: "desc" },
    include: {
      administrateur: { select: { nom: true } },
    },
  });

  const nom = nomComplet(lutteur);
  const verifie =
    lutteur.verification && lutteur.statut !== "A_CONFIRMER";

  const combats = [
    ...lutteur.combatsCommeLutteur1.map((c) => ({
      ...c,
      adversaire: c.lutteur2,
    })),
    ...lutteur.combatsCommeLutteur2.map((c) => ({
      ...c,
      adversaire: c.lutteur1,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const victoires = combats.filter(
    (c) => c.vainqueurId === id
  ).length;

  const defaites = combats.filter(
    (c) => c.vainqueurId !== null && c.vainqueurId !== id
  ).length;

  const sansVainqueur = combats.filter(
    (c) => c.vainqueurId === null
  ).length;

  const initiales = nom
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">

      <header className="bg-[#06291e] text-white shadow-lg">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="text-3xl font-black italic text-[#dfbd62]">
            CNLS 🇸🇳
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-[#dfbd62] px-4 py-3 text-sm font-bold text-[#dfbd62]"
          >
            ← Retour à l'annuaire
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">

        <p className="mb-5 text-sm text-gray-500">
          <Link href="/" className="hover:underline">Accueil</Link>
          {" / Profil du lutteur"}
        </p>

        {/* IDENTITÉ DU LUTTEUR */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-lg">
          <div className="bg-[#123b30] p-6 text-white md:p-10">
            <div className="grid items-center gap-8 md:grid-cols-[260px_1fr]">

              <div className="flex justify-center">
                <div className="flex h-64 w-64 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#dfbd62] bg-[#092b20] shadow-xl">
                  {lutteur.photo ? (
                    <img
                      src={lutteur.photo}
                      alt={`Portrait de ${nom}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl font-black text-[#dfbd62]">
                      {initiales}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <p className="text-sm font-black uppercase tracking-[0.25em] text-[#dfbd62]">
                  Fiche individuelle CNLS
                </p>

                <h1 className="mt-4 text-3xl font-black md:text-5xl">
                  {nom}
                </h1>

                {lutteur.surnom && (
                  <p className="mt-3 text-xl font-bold italic text-[#dfbd62]">
                    « {lutteur.surnom} »
                  </p>
                )}

                <span className={`mt-6 inline-flex rounded-full px-4 py-2 text-xs font-black ${
                  verifie
                    ? "bg-green-100 text-green-800"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {verifie ? "✓ IDENTITÉ VÉRIFIÉE" : "◷ À CONFIRMER"}
                </span>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                    <p className="text-xs font-bold uppercase text-[#dfbd62]">
                      Région
                    </p>
                    <p className="mt-2 text-lg font-bold">
                      {lutteur.region || "Non renseignée"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/10 p-4">
                    <p className="text-xs font-bold uppercase text-[#dfbd62]">
                      Écurie actuelle
                    </p>
                    <p className="mt-2 text-lg font-bold">
                      {lutteur.ecurie?.nom || "Non renseignée"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STATISTIQUES SPORTIVES */}
          <div className="grid grid-cols-2 gap-px bg-gray-200 md:grid-cols-4">
            {[
              { nombre: combats.length, titre: "Combats validés", couleur: "text-[#123b30]" },
              { nombre: victoires, titre: "Victoires", couleur: "text-green-700" },
              { nombre: defaites, titre: "Défaites", couleur: "text-red-700" },
              { nombre: sansVainqueur, titre: "Sans vainqueur indiqué", couleur: "text-[#987321]" },
            ].map((stat) => (
              <div key={stat.titre} className="bg-white p-6 text-center">
                <p className={`text-3xl font-black ${stat.couleur}`}>
                  {stat.nombre}
                </p>
                <p className="mt-2 text-xs font-bold uppercase text-gray-500">
                  {stat.titre}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* INFORMATIONS PERSONNELLES ET ÉCURIE */}
        <section className="mt-7 grid gap-5 lg:grid-cols-2">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="border-b border-gray-100 pb-4 text-xl font-black">
              Informations personnelles
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Nom</p>
                <p className="mt-1 font-bold">{lutteur.nom}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Prénom</p>
                <p className="mt-1 font-bold">{lutteur.prenom || "Non renseigné"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Surnom</p>
                <p className="mt-1 font-bold">{lutteur.surnom || "Non renseigné"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Poids</p>
                <p className="mt-1 font-bold">
                  {lutteur.poids != null ? `${lutteur.poids} kg` : "Non renseigné"}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Région</p>
                <p className="mt-1 font-bold">{lutteur.region || "Non renseignée"}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-400">Statut</p>
                <p className="mt-1 font-bold">{lutteur.statut.replaceAll("_", " ")}</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[#f4f5ef] p-4">
              <p className="text-xs font-black uppercase text-[#987321]">
                Source des informations
              </p>
              <p className="mt-2 text-sm text-gray-700">
                {lutteur.source || "Source non renseignée"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="border-b border-gray-100 pb-4 text-xl font-black">
              🏠 Écurie actuelle
            </h2>

            {lutteur.ecurie ? (
              <div className="mt-5 space-y-5">
                <p className="text-2xl font-black text-[#123b30]">
                  {lutteur.ecurie.nom}
                </p>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400">Région</p>
                  <p className="mt-1 font-semibold">{lutteur.ecurie.region || "Non renseignée"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400">Adresse</p>
                  <p className="mt-1 font-semibold">{lutteur.ecurie.adresse || "Non renseignée"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-400">Téléphone</p>
                  <p className="mt-1 font-semibold">{lutteur.ecurie.telephone || "Non renseigné"}</p>
                </div>
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-[#f4f5ef] p-5 text-sm text-gray-500">
                Aucune affiliation renseignée.
              </p>
            )}
          </div>
        </section>

        {/* HISTORIQUE DES COMBATS */}
        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-black uppercase tracking-widest text-[#987321]">
            Parcours sportif
          </p>
          <h2 className="mt-2 text-2xl font-black">
            ⚔ Historique des combats
          </h2>

          {combats.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#f4f5ef] p-8 text-center">
              <p className="font-bold">Aucun résultat validé disponible</p>
              <p className="mt-2 text-sm text-gray-500">
                Les combats apparaîtront ici après saisie et validation.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {combats.map((combat) => {
                const victoire = combat.vainqueurId === id;
                const defaite = combat.vainqueurId !== null && !victoire;
                const resultat = victoire
                  ? "VICTOIRE"
                  : defaite
                    ? "DÉFAITE"
                    : "VAINQUEUR NON INDIQUÉ";

                return (
                  <article
                    key={combat.id}
                    className="grid gap-4 rounded-xl border border-gray-100 bg-[#fafbf8] p-5 md:grid-cols-[1fr_auto] md:items-center"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase text-gray-400">
                        {dateFr(combat.date)}
                      </p>
                      <p className="mt-2 text-lg font-black">
                        {nom} <span className="text-[#987321]">VS</span>{" "}
                        {nomComplet(combat.adversaire)}
                      </p>
                      <p className="mt-2 text-sm text-gray-500">
                        {combat.evenement || "Événement non renseigné"}
                        {combat.lieu ? ` · ${combat.lieu}` : ""}
                      </p>
                      {combat.resultat && (
                        <p className="mt-2 text-sm font-semibold">
                          Résultat : {combat.resultat}
                        </p>
                      )}
                    </div>

                    <span className={`w-fit rounded-full px-4 py-2 text-xs font-black ${
                      victoire
                        ? "bg-green-100 text-green-800"
                        : defaite
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                    }`}>
                      {resultat}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* HISTORIQUE DU DOSSIER */}
        <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-black uppercase tracking-widest text-[#987321]">
            Traçabilité du dossier
          </p>
          <h2 className="mt-2 text-2xl font-black">
            Historique du profil CNLS
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Créations, modifications et transferts enregistrés par l'administration.
          </p>

          {historiques.length === 0 ? (
            <p className="mt-6 rounded-xl bg-[#f4f5ef] p-6 text-center text-sm text-gray-500">
              Aucun événement historique enregistré.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {historiques.map((h) => {
                const titre =
                  h.action === "CREATION"
                    ? "Création de la fiche"
                    : h.action === "TRANSFERT_ECURIE"
                      ? "Transfert d'écurie"
                      : h.action === "MODIFICATION"
                        ? "Modification du profil"
                        : h.action.replaceAll("_", " ");

                return (
                  <article key={h.id} className="relative border-l-2 border-[#dfbd62] pl-5">
                    <div className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-[#b18b36]" />
                    <p className="font-black text-[#123b30]">{titre}</p>

                    {h.action === "TRANSFERT_ECURIE" && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                        <span className="rounded-lg bg-gray-100 px-3 py-2 font-semibold">
                          {ecurieHistorique(h.avant) || "Ancienne écurie inconnue"}
                        </span>
                        <span className="font-black text-[#987321]">→</span>
                        <span className="rounded-lg bg-green-100 px-3 py-2 font-semibold text-green-800">
                          {ecurieHistorique(h.apres) || "Nouvelle écurie inconnue"}
                        </span>
                      </div>
                    )}

                    <p className="mt-2 text-xs text-gray-500">
                      {dateFr(h.createdAt)} · Par {h.administrateur.nom}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* FIABILITÉ */}
        <section className="mt-7 rounded-2xl border border-[#dfbd62]/40 bg-[#fffdf6] p-6">
          <h2 className="text-xl font-black text-[#123b30]">
            Vérification et fiabilité CNLS
          </h2>
          <span className={`mt-4 inline-flex rounded-full px-4 py-2 text-xs font-black ${
            verifie
              ? "bg-green-100 text-green-800"
              : "bg-amber-100 text-amber-800"
          }`}>
            {verifie ? "✓ IDENTITÉ VÉRIFIÉE" : "◷ INFORMATIONS À CONFIRMER"}
          </span>
          <p className="mt-4 text-sm leading-6 text-gray-600">
            Les statistiques sportives sont calculées uniquement à partir des
            résultats validés dans le système CNLS.
          </p>
        </section>

      </div>

      <footer className="mt-10 bg-[#06291e] p-6 text-center text-sm text-white">
        <p className="font-black text-[#dfbd62]">
          CNLS 🇸🇳 – Classement National des Lutteurs Sénégalais
        </p>
        <p className="mt-2 text-gray-300">
          Transparence · Performance · Excellence
        </p>
        <Link href="/" className="mt-4 inline-block text-[#dfbd62] hover:underline">
          ← Retour à l'accueil
        </Link>
      </footer>
    </main>
  );
}
