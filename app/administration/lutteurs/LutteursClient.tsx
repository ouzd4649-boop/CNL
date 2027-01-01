"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { creerLutteur, modifierLutteur, transfererLutteur } from "./actions";

type Ecurie = { id: string; nom: string };

type Lutteur = {
  id: string;
  nom: string;
  prenom: string | null;
  surnom: string | null;
  region: string | null;
  poids: number | null;
  photo: string | null;
  source: string | null;
  statut: string;
  verification: boolean;
  ecurieId: string | null;
  ecurie: { nom: string } | null;
};

type PhotoCandidate = {
  title: string;
  thumbUrl: string;
  pageUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
  description: string;
};


const champs = [
  { name: "prenom", label: "Prénom", placeholder: "Prénom" },
  { name: "nom", label: "Nom (obligatoire)", placeholder: "Nom du lutteur", required: true },
  { name: "surnom", label: "Surnom", placeholder: "Surnom sportif" },
  { name: "region", label: "Région", placeholder: "Région" },
  { name: "poids", label: "Poids en kg", placeholder: "Ex. 95", type: "number" },
];

function Formulaire({
  lutteur,
  ecuries,
}: {
  lutteur?: Lutteur;
  ecuries: Ecurie[];
}) {
  const action = lutteur ? modifierLutteur : creerLutteur;
  const [photo, setPhoto] = useState(lutteur?.photo || "");
  const [source, setSource] = useState(lutteur?.source || "");
  const [requetePhoto, setRequetePhoto] = useState(
    [lutteur?.prenom, lutteur?.nom, lutteur?.surnom, "lutte sénégalaise"]
      .filter(Boolean).join(" ")
  );
  const [candidats, setCandidats] = useState<PhotoCandidate[]>([]);
  const [rechercheEnCours, setRechercheEnCours] = useState(false);
  const [erreurRecherche, setErreurRecherche] = useState("");

  async function rechercherPhotos() {
    const terme = requetePhoto.trim();
    if (!terme) {
      setErreurRecherche("Entre le nom du lutteur à rechercher.");
      return;
    }

    setRechercheEnCours(true);
    setErreurRecherche("");
    setCandidats([]);

    try {
      const response = await fetch(
        `/api/commons-search?q=${encodeURIComponent(terme)}`,
        { cache: "no-store" }
      );
      const data = await response.json() as {
        results?: PhotoCandidate[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "La recherche a échoué.");
      }

      setCandidats(data.results || []);
      if (!data.results?.length) {
        setErreurRecherche("Aucune photo trouvée. Essaie avec un autre nom.");
      }
    } catch (error) {
      setErreurRecherche(
        error instanceof Error ? error.message : "Erreur pendant la recherche."
      );
    } finally {
      setRechercheEnCours(false);
    }
  }

  function choisirPhoto(candidate: PhotoCandidate) {
    setPhoto(candidate.thumbUrl);
    const attribution =
      `Photo Wikimedia Commons : ${candidate.title} | Auteur : ${candidate.author} | Licence : ${candidate.license}` +
      (candidate.licenseUrl ? ` | Licence : ${candidate.licenseUrl}` : "") +
      ` | Source : ${candidate.pageUrl}`;

    setSource((actuel) => {
      const autres = actuel
        .split("\n")
        .filter((ligne) => !ligne.startsWith("Photo Wikimedia Commons :"));
      return [...autres, attribution].filter(Boolean).join("\n");
    });
    setCandidats([]);
    setErreurRecherche("Photo sélectionnée. Vérifie qu'il s'agit du bon lutteur.");
  }

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      {lutteur && <input type="hidden" name="id" value={lutteur.id} />}

      {champs.map((champ) => (
        <label key={champ.name} className="block">
          <span className="mb-1 block text-sm font-semibold text-gray-700">
            {champ.label}
          </span>
          <input
            name={champ.name}
            type={champ.type || "text"}
            required={champ.required}
            min={champ.type === "number" ? "1" : undefined}
            max={champ.type === "number" ? "300" : undefined}
            step={champ.type === "number" ? "0.1" : undefined}
            defaultValue={lutteur ? (lutteur[champ.name as keyof Lutteur] as string | number | null) ?? "" : ""}
            placeholder={champ.placeholder}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#123b30]"
          />
        </label>
      ))}

      <section className="md:col-span-2 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <h3 className="text-lg font-bold text-[#123b30]">
          Rechercher une photo sur Wikimedia Commons
        </h3>
        <p className="mt-1 text-sm text-gray-600">
          Recherche une image sur Internet. Vérifie l'identité du lutteur et les conditions d'utilisation avant de la sélectionner.
        </p>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={requetePhoto}
            onChange={(e) => setRequetePhoto(e.target.value)}
            placeholder="Nom du lutteur"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white p-3"
          />
          <button
            type="button"
            onClick={rechercherPhotos}
            disabled={rechercheEnCours}
            className="rounded-lg bg-[#123b30] px-5 py-3 font-bold text-white disabled:opacity-60"
          >
            {rechercheEnCours ? "Recherche..." : "Rechercher des photos"}
          </button>
        </div>

        {erreurRecherche && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800" aria-live="polite">
            {erreurRecherche}
          </p>
        )}

        {candidats.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {candidats.map((candidate) => (
              <article key={candidate.pageUrl} className="overflow-hidden rounded-xl border border-gray-200 bg-white p-3">
                <img
                  src={candidate.thumbUrl}
                  alt={candidate.title}
                  className="h-44 w-full rounded-lg bg-gray-100 object-cover"
                  loading="lazy"
                />
                <p className="mt-2 break-words text-sm font-bold">{candidate.title}</p>
                <p className="mt-1 text-xs text-gray-600">Auteur : {candidate.author}</p>
                <p className="mt-1 text-xs text-gray-600">Licence : {candidate.license}</p>
                <a
                  href={candidate.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-blue-700 underline"
                >
                  Consulter la source et les conditions
                </a>
                <button
                  type="button"
                  onClick={() => choisirPhoto(candidate)}
                  className="mt-3 w-full rounded-lg bg-[#dfbd62] px-3 py-2 text-sm font-bold text-[#123b30]"
                >
                  Utiliser cette photo
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <label className="block md:col-span-2">
        <span className="mb-1 block text-sm font-semibold text-gray-700">Photo sélectionnée (URL)</span>
        <input
          name="photo"
          type="url"
          value={photo}
          onChange={(e) => setPhoto(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-lg border border-gray-300 bg-white p-3"
        />
        {photo && (
          <img
            src={photo}
            alt="Aperçu de la photo sélectionnée"
            className="mt-3 h-40 w-40 rounded-xl border border-gray-200 object-cover"
          />
        )}
      </label>

      <label className="block md:col-span-2">
        <span className="mb-1 block text-sm font-semibold text-gray-700">Source de l'information et attribution de la photo</span>
        <textarea
          name="source"
          value={source}
          onChange={(e) => setSource(e.target.value)}
          rows={3}
          placeholder="Source ou référence de l'information"
          className="w-full rounded-lg border border-gray-300 bg-white p-3"
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-gray-700">Écurie</span>
        <select
          name="ecurieId"
          defaultValue={lutteur?.ecurieId || ""}
          className="w-full rounded-lg border border-gray-300 bg-white p-3"
        >
          <option value="">Aucune écurie renseignée</option>
          {ecuries.map((ecurie) => (
            <option key={ecurie.id} value={ecurie.id}>{ecurie.nom}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-gray-700">Statut de la fiche</span>
        <select
          name="statut"
          defaultValue={lutteur?.statut || "A_CONFIRMER"}
          className="w-full rounded-lg border border-gray-300 bg-white p-3"
        >
          <option value="A_CONFIRMER">À confirmer</option>
          <option value="A_VERIFIER">À vérifier</option>
          <option value="VALIDE">Validé</option>
          <option value="CONTESTE">Contesté</option>
        </select>
      </label>

      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button
          type="submit"
          className="rounded-lg bg-[#123b30] px-6 py-3 font-bold text-white hover:bg-[#19513e]"
        >
          {lutteur ? "Enregistrer les modifications" : "Ajouter le lutteur"}
        </button>
        {lutteur && (
          <Link
            href={`/lutteurs/${lutteur.id}`}
            target="_blank"
            className="text-sm font-semibold text-[#8b6b2d] underline"
          >
            Voir le profil public
          </Link>
        )}
      </div>
    </form>
  );
}

export default function LutteursClient({
  lutteurs,
  ecuries,
  message,
}: {
  lutteurs: Lutteur[];
  ecuries: Ecurie[];
  message?: string;
}) {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState("TOUS");
  const [ajoutOuvert, setAjoutOuvert] = useState(false);

  const resultat = useMemo(() => {
    const terme = recherche.toLowerCase().trim();

    return lutteurs.filter((l) => {
      const correspond = [
        l.nom, l.prenom, l.surnom, l.region, l.ecurie?.nom,
      ].filter(Boolean).some((v) => v!.toLowerCase().includes(terme));

      const statutCorrespond =
        filtre === "TOUS" ||
        (filtre === "A_VERIFIER"
          ? !l.verification || l.statut === "A_CONFIRMER" || l.statut === "A_VERIFIER"
          : l.statut === filtre);

      return correspond && statutCorrespond;
    });
  }, [lutteurs, recherche, filtre]);

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">
      <header className="bg-[#123b30] px-5 py-5 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-3xl font-black text-[#dfbd62]">CNLS</p>
            <p className="text-xs tracking-widest">GESTION DES LUTTEURS</p>
          </div>
          <Link href="/administration" className="rounded-lg border border-[#dfbd62] px-4 py-3 text-sm font-bold text-[#dfbd62]">
            ← Tableau de bord
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="text-3xl font-black">Gestion des lutteurs</h1>
        <p className="mt-2 text-gray-600">
          Ajouter, rechercher, modifier et vérifier les fiches du CNLS.
        </p>

        {message && (
          <p className={`mt-5 rounded-lg p-4 font-semibold ${
              message === "already_assigned"
                ? "bg-amber-100 text-amber-800"
                : "bg-green-100 text-green-800"
            }`}>
            {message === "created"
              ? "Le lutteur a été ajouté."
              : message === "transferred"
                ? "Le rattachement à l'écurie a été mis à jour."
                : message === "already_assigned"
                  ? "Aucun changement : ce lutteur possède déjà cette affiliation."
                  : "Les modifications ont été enregistrées."}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-3xl font-black text-[#a17b29]">{lutteurs.length}</p>
            <p className="text-sm text-gray-600">Fiches enregistrées</p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-3xl font-black text-green-700">
              {lutteurs.filter((l) => l.verification && l.statut === "VALIDE").length}
            </p>
            <p className="text-sm text-gray-600">Fiches validées</p>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-3xl font-black text-amber-700">
              {lutteurs.filter((l) => !l.verification || l.statut !== "VALIDE").length}
            </p>
            <p className="text-sm text-gray-600">Non validées</p>
          </div>
        </div>

        <section className="mt-7 rounded-xl bg-white p-5 shadow-sm">
          <button
            type="button"
            onClick={() => setAjoutOuvert(!ajoutOuvert)}
            className="rounded-lg bg-[#123b30] px-5 py-3 font-bold text-white"
          >
            {ajoutOuvert ? "Fermer le formulaire" : "+ Ajouter un lutteur"}
          </button>

          {ajoutOuvert && (
            <div className="mt-6 border-t pt-5">
              <h2 className="mb-4 text-xl font-black">Nouvelle fiche</h2>
              <Formulaire ecuries={ecuries} />
            </div>
          )}
        </section>

        <section className="mt-7 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Annuaire administratif</h2>

          <div className="mt-4 grid gap-3 md:grid-cols-[1fr_230px]">
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher par nom, surnom, région ou écurie..."
              className="w-full rounded-lg border border-gray-300 p-3"
            />
            <select
              value={filtre}
              onChange={(e) => setFiltre(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white p-3"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="A_VERIFIER">À vérifier / confirmer</option>
              <option value="VALIDE">Validés</option>
              <option value="CONTESTE">Contestés</option>
            </select>
          </div>

          <p className="my-4 text-sm text-gray-500">
            {resultat.length} fiche(s) affichée(s)
          </p>

          <div className="space-y-3">
            {resultat.map((l) => (
              <details key={l.id} className="rounded-xl border border-gray-200 p-4">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">
                      {l.prenom ? `${l.prenom} ${l.nom}` : l.nom}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {l.ecurie?.nom || "Sans écurie"} · {l.region || "Région inconnue"}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    l.statut === "VALIDE" && l.verification
                      ? "bg-green-100 text-green-800"
                      : l.statut === "CONTESTE"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                  }`}>
                    {l.statut === "VALIDE" && l.verification
                      ? "Validé"
                      : l.statut === "CONTESTE"
                        ? "Contesté"
                        : l.statut === "A_VERIFIER"
                          ? "À vérifier"
                          : "À confirmer"}
                  </span>
                  <span className="text-sm font-bold text-[#987321]">Modifier ↓</span>
                </summary>

                <div className="mt-5 border-t pt-5">
                  <Formulaire lutteur={l} ecuries={ecuries} />
                </div>

                <div className="mt-5 rounded-xl border border-[#dfbd62] bg-[#fbfaf6] p-4">
                  <h3 className="font-black text-[#173b30]">
                    Rattachement et transfert d'écurie
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Écurie actuelle : <strong>{l.ecurie?.nom || "Sans écurie"}</strong>
                  </p>

                  <form action={transfererLutteur} className="mt-4 flex flex-wrap items-end gap-3">
                    <input type="hidden" name="id" value={l.id} />

                    <label className="min-w-[220px] flex-1 text-sm font-semibold">
                      Nouvelle écurie
                      <select
                        name="ecurieId"
                        defaultValue={l.ecurieId || ""}
                        className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 font-normal"
                      >
                        <option value="">Sans écurie</option>
                        {ecuries.map((ecurie) => (
                          <option key={ecurie.id} value={ecurie.id}>
                            {ecurie.nom}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="submit"
                      className="rounded-lg bg-[#123b30] px-5 py-3 text-sm font-bold text-white hover:bg-[#19513e]"
                    >
                      {l.ecurieId ? "Enregistrer le transfert" : "Rattacher le lutteur"}
                    </button>
                  </form>
                </div>
              </details>
            ))}

            {resultat.length === 0 && (
              <p className="py-8 text-center text-gray-500">
                Aucun lutteur trouvé.
              </p>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
