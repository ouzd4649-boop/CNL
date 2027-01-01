"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Lutteur = {
  id: string;
  nom: string;
  prenom: string | null;
  surnom: string | null;
  region: string | null;
  photo: string | null;
  statut: string;
  verification: boolean;
  ecurie: { nom: string } | null;
};

type Props = {
  lutteurs: Lutteur[];
  combatsTotal: number;
  ecuriesTotal: number;
  lutteursVerifies: number;
};

function nomComplet(l: Lutteur) {
  return l.prenom ? `${l.prenom} ${l.nom}` : l.nom;
}

function initiales(l: Lutteur) {
  return nomComplet(l)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0])
    .join("")
    .toUpperCase();
}

function BadgeVerification({ lutteur }: { lutteur: Lutteur }) {
  const valide =
    lutteur.verification && lutteur.statut !== "A_CONFIRMER";

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
      valide
        ? "bg-green-100 text-green-800"
        : "bg-amber-100 text-amber-800"
    }`}>
      {valide ? "✓ Vérifié" : "◷ À confirmer"}
    </span>
  );
}

function PhotoLutteur({ lutteur, grand = false }: {
  lutteur: Lutteur;
  grand?: boolean;
}) {
  return (
    <div className={`${grand ? "h-28 w-full" : "h-10 w-10"} flex items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#17543d] to-[#092b20] text-[#e4c36b] font-black`}>
      {lutteur.photo ? (
        <img
          src={lutteur.photo}
          alt={nomComplet(lutteur)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className={grand ? "text-3xl" : "text-sm"}>
          {initiales(lutteur)}
        </span>
      )}
    </div>
  );
}

export default function ClassementClient({
  lutteurs,
  combatsTotal,
  ecuriesTotal,
  lutteursVerifies,
}: Props) {
  const [recherche, setRecherche] = useState("");
  const [region, setRegion] = useState("Toutes");

  const regions = useMemo(
    () => [...new Set(lutteurs.map((l) => l.region).filter(Boolean))].sort(),
    [lutteurs]
  );

  const resultat = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return lutteurs.filter((l) => {
      const correspondRecherche = [
        l.nom,
        l.prenom,
        l.surnom,
        l.region,
        l.ecurie?.nom,
      ]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(terme));

      const correspondRegion =
        region === "Toutes" || l.region === region;

      return correspondRecherche && correspondRegion;
    });
  }, [lutteurs, recherche, region]);

  const apercu = resultat.slice(0, 5);
  const vedettes = resultat.slice(0, 4);

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#172b22]">

      {/* NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-[#c9ad5c]/30 bg-[#06291e] text-white shadow-lg">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <Link href="/" className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#dfbd62]/60 bg-[#0b3b2b] text-2xl"
            >
              🇸🇳
            </span>
            <div className="min-w-0 max-w-[300px] leading-tight">
              <p className="text-xs font-black uppercase tracking-wide text-[#e4c35c] sm:text-sm md:text-base">
                CLASSEMENT NATIONAL
              </p>
              <p className="text-xs font-black uppercase tracking-wide text-white sm:text-sm md:text-base">
                DES LUTTEURS SÉNÉGALAIS <span aria-hidden="true">🇸🇳</span>
              </p>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2 text-sm font-semibold">
            <a href="#" className="rounded-lg bg-[#dfbd62] px-4 py-3 text-[#13291f]">⌂ Accueil</a>
            <a href="#classement" className="rounded-lg px-3 py-3 hover:bg-white/10">🏆 Classements</a>
            <a href="#lutteurs" className="rounded-lg px-3 py-3 hover:bg-white/10">♟ Lutteurs</a>
            <a href="#combats" className="rounded-lg px-3 py-3 hover:bg-white/10">⚔ Combats</a>
            <a href="#statistiques" className="rounded-lg px-3 py-3 hover:bg-white/10">▥ Statistiques</a>
            <a href="#apropos" className="rounded-lg px-3 py-3 hover:bg-white/10">ⓘ À propos</a>
            <a href="/administration" className="rounded-lg border border-[#dfbd62] px-4 py-3 font-bold text-[#dfbd62]">⚙ Administration</a>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-4 py-4 md:px-6">

        {/* BANNIÈRE PRINCIPALE */}
                {/* BANNIÈRE PRINCIPALE */}
        <section className="relative grid min-h-[360px] overflow-hidden rounded-2xl bg-[#082b20] text-white shadow-xl lg:min-h-[430px] lg:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center p-7 md:p-12">
            <p className="mb-4 text-sm font-black uppercase tracking-[0.25em] text-[#e3c15d]">
              La référence numérique de la lutte
            </p>
            <h1 className="max-w-2xl text-4xl font-black leading-tight md:text-6xl">
              Le classement national de la
              <span className="text-[#e5c35f]"> lutte sénégalaise</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-gray-200">
              Les lutteurs, les combats et les performances réunis
              dans une plateforme de référence.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#classement" className="rounded-lg bg-[#dfbd62] px-6 py-3 font-black text-[#102c20] shadow">
                🏆 Voir le classement →
              </a>
              <a href="#lutteurs" className="rounded-lg border border-white/70 px-6 py-3 font-bold text-white hover:bg-white/10">
                ♟ Explorer les lutteurs
              </a>
            </div>
          </div>

          <figure className="relative min-h-[280px] overflow-hidden lg:min-h-[430px]">
            <img
              src="/images/lutte/combat-2026.jpg"
              alt="Combat de lutte traditionnelle sénégalaise au festival de Dialaw en 2026"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#031b13]/90 via-[#031b13]/15 to-transparent" />
            <figcaption className="absolute bottom-6 left-6 right-6 z-10">
              <span className="rounded-full bg-[#dfbd62] px-3 py-1 text-xs font-black uppercase tracking-wider text-[#102c20]">
                Sénégal · 2026
              </span>
              <p className="mt-3 text-2xl font-black text-white">
                La lutte, notre passion
              </p>
              <p className="mt-1 text-sm text-gray-200">
                Combat traditionnel · Festival de Dialaw
              </p>
            </figcaption>
          </figure>
        </section>

        {/* STATISTIQUES */}
        <section
          id="statistiques"
          className="cnl-cartes-visuelles mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {/* LUTTEURS RECENSÉS */}
          <article className="group relative isolate min-h-[170px] overflow-hidden rounded-2xl border border-white/20 bg-[#07563b] text-white shadow-lg">
            <img
              src="/images/lutte/jeunes-lutteurs-2026.jpg"
              alt="Jeunes pratiquants de lutte sénégalaise à Thiès"
              loading="lazy"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#052b20]/95 via-[#052b20]/75 to-[#052b20]/15" />
            <div className="relative flex min-h-[170px] flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">♟</span>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Annuaire national
                </span>
              </div>
              <div>
                <p className="text-4xl font-black tracking-tight md:text-5xl">
                  {lutteurs.length}
                </p>
                <p className="mt-1 text-sm font-bold">Lutteurs recensés</p>
                <p className="mt-1 text-xs text-white/80">
                  Les acteurs de la lutte sénégalaise
                </p>
              </div>
            </div>
          </article>

          {/* DISCIPLINES */}
          <article className="group relative isolate min-h-[170px] overflow-hidden rounded-2xl border border-white/20 bg-[#87661c] text-white shadow-lg">
            <img
              src="/images/lutte/combat-2026.jpg"
              alt="Combat de lutte traditionnelle sénégalaise"
              loading="lazy"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#49350d]/95 via-[#49350d]/75 to-[#49350d]/15" />
            <div className="relative flex min-h-[170px] flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">🤼</span>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Deux disciplines
                </span>
              </div>
              <div>
                <p className="text-4xl font-black tracking-tight md:text-5xl">
                  02
                </p>
                <p className="mt-1 text-sm font-bold">Disciplines</p>
                <p className="mt-1 text-xs text-white/90">
                  Avec frappe · Sans frappe
                </p>
              </div>
            </div>
          </article>

          {/* COMBATS ENREGISTRÉS */}
          <article className="group relative isolate min-h-[170px] overflow-hidden rounded-2xl border border-white/20 bg-[#07563b] text-white shadow-lg">
            <img
              src="/images/lutte/arena-2026.jpg"
              alt="Ambiance populaire autour de la lutte à Toubab Dialaw"
              loading="lazy"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#052b20]/95 via-[#052b20]/75 to-[#052b20]/15" />
            <div className="relative flex min-h-[170px] flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">⚔</span>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Base de données
                </span>
              </div>
              <div>
                <p className="text-4xl font-black tracking-tight md:text-5xl">
                  {combatsTotal}
                </p>
                <p className="mt-1 text-sm font-bold">Combats enregistrés</p>
                <p className="mt-1 text-xs text-white/80">
                  Résultats après saisie et validation
                </p>
              </div>
            </div>
          </article>

          {/* CLASSEMENT ÉVOLUTIF */}
          <article className="group relative isolate min-h-[170px] overflow-hidden rounded-2xl border border-white/20 bg-[#87661c] text-white shadow-lg">
            <img
              src="/images/lutte/podium-classement.svg"
              alt="Illustration d'un trophée et d'un podium sportif"
              loading="lazy"
              className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#49350d]/95 via-[#49350d]/65 to-transparent" />
            <div className="relative flex min-h-[170px] flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">🏆</span>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Après validation
                </span>
              </div>
              <div>
                <p className="text-3xl font-black tracking-tight md:text-4xl">
                  ÉVOLUTIF
                </p>
                <p className="mt-1 text-sm font-bold">
                  Classement national
                </p>
                <p className="mt-1 text-xs text-white/90">
                  Selon les performances validées
                </p>
              </div>
            </div>
          </article>
        </section>

        {/* CLASSEMENT ET ACTUALITÉS */}
        <section id="classement" className="mt-5 grid grid-cols-1 gap-5">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black">🏆 Annuaire national</h2>
                <p className="text-sm text-gray-500">
                  Aperçu des lutteurs recensés, par ordre alphabétique.
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-2 text-xs font-bold text-amber-800">
                Classement officiel en préparation
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead className="bg-[#073a2b] text-xs text-white">
                  <tr>
                    <th className="p-3">N°</th>
                    <th className="p-3">LUTTEUR</th>
                    <th className="p-3">RÉGION</th>
                    <th className="p-3">ÉCURIE</th>
                    <th className="p-3">STATUT</th>
                    <th className="p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {apercu.map((l, i) => (
                    <tr key={l.id} className="border-b border-gray-100 hover:bg-[#f5f7f2]">
                      <td className="p-3 font-bold text-[#997321]">
                        {String(i + 1).padStart(2, "0")}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <PhotoLutteur lutteur={l} />
                          <Link
                            href={`/lutteurs/${l.id}`}
                            className="font-bold hover:text-[#a27b24] hover:underline"
                          >
                            {nomComplet(l)}
                          </Link>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{l.region || "—"}</td>
                      <td className="p-3 text-sm">{l.ecurie?.nom || "—"}</td>
                      <td className="p-3"><BadgeVerification lutteur={l} /></td>
                      <td className="p-3">
                        <Link href={`/lutteurs/${l.id}`} className="font-bold">›</Link>
                      </td>
                    </tr>
                  ))}
                  {apercu.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-gray-500">
                        Aucun lutteur correspondant.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              L'ordre affiché est alphabétique et ne représente pas un classement sportif.
            </p>
            <a href="#lutteurs" className="mt-4 inline-block rounded-lg bg-[#073a2b] px-5 py-3 text-sm font-bold text-white">
              Explorer tous les lutteurs →
            </a>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-black">▣ Actualités nationales</h2>
                <span className="text-xs text-gray-400">Informations</span>
              </div>
              <figure className="overflow-hidden rounded-xl bg-[#f4f5ef]">
                <img
                  src="/images/lutte/arena-2026.jpg"
                  alt="Ambiance populaire de la lutte traditionnelle à Toubab Dialaw en 2026"
                  loading="lazy"
                  className="h-72 w-full object-cover"
                />
                <figcaption className="p-3">
                  <p className="font-black text-[#123b30]">
                    La passion de la lutte sénégalaise
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Toubab Dialaw · Avril 2026 · Photographie d'illustration
                  </p>
                  <p className="mt-2 text-sm text-gray-600">
                    Les annonces officielles du Classement National des Lutteurs Sénégalais seront publiées après vérification.
                  </p>
                </figcaption>
              </figure>
            </div>

            <div id="combats" className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-xl font-black">⚔ Combats récents</h2>
              <div className="overflow-hidden rounded-xl bg-[#f4f5ef]">
                <img
                  src="/images/lutte/entrainement-ecurie-2026.jpg"
                  alt="Séance d'entraînement de l'écurie Mbolo à Thiès en avril 2026"
                  loading="lazy"
                  className="h-72 w-full object-cover"
                />
                <div className="p-4">
                  <p className="font-black">Suivi des compétitions</p>
                  <p className="mt-1 text-sm text-gray-600">
                    Aucun combat enregistré dans la base du Classement National des Lutteurs Sénégalais pour le moment.
                    Les résultats seront affichés après saisie et validation.
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Photographie d'entraînement · Thiès · Avril 2026
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXPLORER LES LUTTEURS */}
        <section id="lutteurs" className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,2.2fr)_minmax(300px,0.8fr)]">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black">♟ Explorer les lutteurs</h2>
                <p className="text-sm text-gray-500">
                  Découvrez les profils et les informations enregistrées.
                </p>
              </div>
              <span className="text-sm font-bold text-[#987321]">
                {resultat.length} résultat(s)
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px]">
              <input
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="⌕ Rechercher un lutteur, un surnom..."
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm outline-none focus:border-[#0b573b]"
              />
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white p-3 text-sm"
              >
                <option value="Toutes">Toutes les régions</option>
                {regions.map((r) => (
                  <option key={r} value={r!}>{r}</option>
                ))}
              </select>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              {vedettes.map((l) => (
                <Link
                  key={l.id}
                  href={`/lutteurs/${l.id}`}
                  className="overflow-hidden rounded-xl border border-gray-200 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <PhotoLutteur lutteur={l} grand />
                  <div className="p-3">
                    <p className="line-clamp-1 font-black">{nomComplet(l)}</p>
                    <p className="mt-1 line-clamp-1 text-sm italic text-gray-500">
                      {l.surnom || "Surnom non renseigné"}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      {l.ecurie?.nom || "Écurie non renseignée"}
                    </p>
                    <div className="mt-3">
                      <BadgeVerification lutteur={l} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {vedettes.length === 0 && (
              <p className="py-10 text-center text-gray-500">
                Aucun lutteur trouvé avec ces critères.
              </p>
            )}

            <p className="mt-5 text-center text-sm text-gray-500">
              Les profils sont accessibles en cliquant sur leur carte.
            </p>
          </div>

          {/* DISCIPLINES */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-5 text-xl font-black">🤼 Les disciplines de la lutte</h2>

            <div className="mb-4 rounded-xl bg-[#e9f3e9] p-4">
              <span className="text-3xl">🤼</span>
              <h3 className="mt-2 font-black text-[#07563b]">Lutte avec frappe</h3>
              <p className="mt-1 text-sm text-gray-600">
                Discipline autorisant les coups selon les règles applicables.
              </p>
            </div>

            <div className="rounded-xl bg-[#f5eed9] p-4">
              <span className="text-3xl">🤼</span>
              <h3 className="mt-2 font-black text-[#80601a]">Lutte sans frappe</h3>
              <p className="mt-1 text-sm text-gray-600">
                Discipline traditionnelle centrée sur la prise et le plaquage.
              </p>
            </div>
          </div>
        </section>

        {/* FIABILITÉ DES DONNÉES */}
        <section className="mt-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black text-[#8b681f]">
            🛡 Fiabilité des données
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Chaque information doit être vérifiée avant publication.
          </p>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <p className="font-bold">🔎 À rechercher</p>
              <p className="text-xs text-gray-600">Information non encore renseignée.</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <p className="font-bold text-amber-800">◷ À vérifier</p>
              <p className="text-xs text-gray-600">Information trouvée, en cours de validation.</p>
            </div>
            <div className="rounded-lg bg-green-50 p-3">
              <p className="font-bold text-green-800">✓ Validé</p>
              <p className="text-xs text-gray-600">Information confirmée et publiée.</p>
            </div>
          </div>

          <p className="mt-3 text-xs text-gray-500">
            {lutteursVerifies} profil(s) actuellement vérifié(s) sur {lutteurs.length}.
            {ecuriesTotal} écurie(s) enregistrée(s).
          </p>
        </section>

      </div>

      {/* PIED DE PAGE */}
      <footer id="apropos" className="mt-8 bg-[#06291e] text-white">
        <div className="mx-auto grid max-w-[1600px] gap-8 px-6 py-8 md:grid-cols-3">
          <div>
            <p className="flex items-center gap-3 text-lg font-black uppercase leading-tight tracking-wide text-[#e4c35c] md:text-xl">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#dfbd62]/60 bg-[#0b3b2b] text-xl"
              >
                🇸🇳
              </span>
              <span>
                CLASSEMENT NATIONAL
                <br />
                DES LUTTEURS SÉNÉGALAIS 🇸🇳
              </span>
            </p>
            <p className="mt-2 text-sm">La référence nationale de la lutte sénégalaise.</p>
          </div>
          <div>
            <p className="font-bold text-[#e4c35c]">La référence de la lutte sénégalaise</p>
            <p className="mt-2 text-sm text-gray-300">Transparence · Performance · Excellence</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <a href="#classement">Classements</a>
              <a href="#lutteurs">Profils</a>
              <a href="#combats">Combats</a>
              <a href="#statistiques">Statistiques</a>
            </div>
          </div>
          <div id="administration">
            <p className="font-bold text-[#e4c35c]">Fiabilité et transparence</p>
            <p className="mt-2 text-sm text-gray-300">
              Les résultats sont publiés après vérification.
            </p>
            <p className="mt-3 text-xs text-gray-400">
              Administration sécurisée — accès réservé.
            </p>
          </div>
        </div>
        <div className="border-t border-white/20 px-5 py-4 text-center text-xs text-gray-300">
          🇸🇳 CLASSEMENT NATIONAL DES LUTTEURS SÉNÉGALAIS © 2027. Tous droits réservés.
        </div>
      </footer>
    
        {/* GALERIE PHOTOGRAPHIQUE */}
        <section id="galerie-lutte-cnl" className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
          <div className="mb-5">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#a17b29]">
              Patrimoine sportif sénégalais
            </p>
            <h2 className="mt-2 text-2xl font-black text-[#123b30] md:text-3xl">
              La lutte sénégalaise en images
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Arènes, entraînements et nouvelle génération de pratiquants.
              Photographies documentaires de 2026.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <figure className="group overflow-hidden rounded-xl border border-gray-100">
              <img
                src="/images/lutte/combat-2026.jpg"
                alt="Combat traditionnel de lutte à Toubab Dialaw"
                loading="lazy"
                className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <figcaption className="p-3">
                <p className="font-black text-[#123b30]">Le combat</p>
                <p className="mt-1 text-xs text-gray-500">Toubab Dialaw · 25 avril 2026</p>
              </figcaption>
            </figure>

            <figure className="group overflow-hidden rounded-xl border border-gray-100">
              <img
                src="/images/lutte/arena-2026.jpg"
                alt="Public présent lors d'un événement de lutte à Toubab Dialaw"
                loading="lazy"
                className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <figcaption className="p-3">
                <p className="font-black text-[#123b30]">L'ambiance des arènes</p>
                <p className="mt-1 text-xs text-gray-500">Toubab Dialaw · 26 avril 2026</p>
              </figcaption>
            </figure>

            <figure className="group overflow-hidden rounded-xl border border-gray-100">
              <img
                src="/images/lutte/jeunes-lutteurs-2026.jpg"
                alt="Jeunes pratiquants de lutte à Madina Fall, Thiès"
                loading="lazy"
                className="h-52 w-full object-cover object-top transition duration-500 group-hover:scale-105"
              />
              <figcaption className="p-3">
                <p className="font-black text-[#123b30]">La relève</p>
                <p className="mt-1 text-xs text-gray-500">Madina Fall, Thiès · 17 avril 2026</p>
              </figcaption>
            </figure>

            <figure className="group overflow-hidden rounded-xl border border-gray-100">
              <img
                src="/images/lutte/entrainement-ecurie-2026.jpg"
                alt="Entraînement de l'écurie Mbolo à Thiès"
                loading="lazy"
                className="h-52 w-full object-cover object-center transition duration-500 group-hover:scale-105"
              />
              <figcaption className="p-3">
                <p className="font-black text-[#123b30]">La préparation</p>
                <p className="mt-1 text-xs text-gray-500">Écurie Mbolo, Thiès · 20 avril 2026</p>
              </figcaption>
            </figure>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Crédits photographiques et licences : public/images/lutte/CREDITS.txt
          </p>
        </section>

      </main>
  );
}
