import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";
import { creerCombat } from "./actions";

export const instant = false;

function nomComplet(lutteur: {
  nom: string;
  prenom: string | null;
}) {
  return lutteur.prenom
    ? `${lutteur.prenom} ${lutteur.nom}`
    : lutteur.nom;
}

function libelleStatut(statut: string) {
  const statuts: Record<string, string> = {
    PROGRAMME: "Programmé",
    CONFIRME: "Confirmé",
    EN_DIRECT: "En direct",
    TERMINE: "Terminé",
    REPORTE: "Reporté",
    ANNULE: "Annulé",
  };

  return statuts[statut] || statut;
}

export default async function GestionCombats({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const [{ message }, lutteurs, combats] = await Promise.all([
    searchParams,
    prisma.lutteur.findMany({
      orderBy: { nom: "asc" },
      select: {
        id: true,
        nom: true,
        prenom: true,
      },
    }),
    prisma.combat.findMany({
      orderBy: { date: "desc" },
      include: {
        lutteur1: { select: { nom: true, prenom: true } },
        lutteur2: { select: { nom: true, prenom: true } },
        vainqueur: { select: { nom: true, prenom: true } },
      },
    }),
  ]);

  const messages: Record<string, string> = {
    created: "Le combat a été enregistré.",
    missing: "La date et les deux lutteurs sont obligatoires.",
    invalid_date: "La date saisie est invalide.",
    invalid_status: "Le statut sélectionné n'est pas autorisé.",
    same_wrestler: "Un lutteur ne peut pas combattre contre lui-même.",
    invalid_winner: "Le vainqueur doit être l'un des deux participants.",
    unknown_wrestler: "Un des lutteurs sélectionnés est introuvable.",
  };

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">
      <header className="bg-[#123b30] p-6 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-black text-[#dfbd62]">CNLS</p>
            <p className="text-xs tracking-widest">
              ADMINISTRATION DES COMBATS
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

      <section className="mx-auto max-w-6xl space-y-7 px-5 py-10">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[#987321]">
            Gestion du CNLS
          </p>
          <h1 className="mt-2 text-3xl font-black">
            Gestion des combats
          </h1>
          <p className="mt-2 text-gray-600">
            Enregistrer les confrontations, leurs informations officielles et leurs résultats.
          </p>
        </div>

        {message && (
          <div
            className={`rounded-lg p-4 text-sm font-semibold ${
              message === "created"
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {messages[message] || "Une opération a été demandée."}
          </div>
        )}

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Combats enregistrés</p>
          <p className="mt-1 text-3xl font-black text-[#a17b29]">
            {combats.length}
          </p>
        </div>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black">Enregistrer un combat</h2>

          <p className="mt-2 text-sm text-gray-500">
            Saisie actuelle dans l'administration. L'importation automatique des données de la Fédération sera mise en place après obtention de son autorisation et de son accès technique.
          </p>

          <form action={creerCombat} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold">
              Date et heure du combat *
              <input
                name="date"
                type="datetime-local"
                required
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Lieu du combat
              <input
                name="lieu"
                placeholder="Exemple : Dakar Arena"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Premier lutteur *
              <select
                name="lutteur1Id"
                required
                defaultValue=""
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 font-normal"
              >
                <option value="" disabled>Choisir un lutteur</option>
                {lutteurs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {nomComplet(l)}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold">
              Deuxième lutteur *
              <select
                name="lutteur2Id"
                required
                defaultValue=""
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 font-normal"
              >
                <option value="" disabled>Choisir un lutteur</option>
                {lutteurs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {nomComplet(l)}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold">
              Événement
              <input
                name="evenement"
                placeholder="Exemple : Grand combat de la saison"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Promoteur
              <input
                name="promoteur"
                placeholder="Nom du promoteur"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Diffuseur
              <input
                name="diffuseur"
                placeholder="Nom de la chaîne ou du diffuseur"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Statut du combat
              <select
                name="statut"
                defaultValue="PROGRAMME"
                required
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 font-normal"
              >
                <option value="PROGRAMME">Programmé</option>
                <option value="CONFIRME">Confirmé</option>
                <option value="EN_DIRECT">En direct</option>
                <option value="TERMINE">Terminé</option>
                <option value="REPORTE">Reporté</option>
                <option value="ANNULE">Annulé</option>
              </select>
            </label>

            <label className="text-sm font-semibold">
              Vainqueur
              <select
                name="vainqueurId"
                defaultValue=""
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white p-3 font-normal"
              >
                <option value="">Non renseigné / combat à venir</option>
                {lutteurs.map((l) => (
                  <option key={l.id} value={l.id}>
                    {nomComplet(l)}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-xs font-normal text-gray-500">
                Le vainqueur doit être l'un des deux participants.
              </span>
            </label>

            <label className="text-sm font-semibold">
              Résultat ou décision
              <input
                name="resultat"
                placeholder="Exemple : victoire par décision"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Nom de la source
              <input
                name="sourceNom"
                placeholder="Exemple : Fédération sénégalaise de lutte"
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <label className="text-sm font-semibold">
              Adresse de la source
              <input
                name="sourceUrl"
                type="url"
                placeholder="https://exemple.sn/..."
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal"
              />
            </label>

            <div className="md:col-span-2 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
              Tout résultat saisi ici sera enregistré comme non validé. Il ne devra pas être présenté comme résultat officiel avant vérification.
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-[#123b30] px-6 py-3 font-bold text-white hover:bg-[#19513e]"
              >
                Enregistrer le combat
              </button>
            </div>
          </form>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-black">
            Historique des combats
          </h2>

          {combats.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center text-gray-500">
              Aucun combat enregistré pour le moment.
            </div>
          ) : (
            <div className="space-y-4">
              {combats.map((combat) => (
                <article
                  key={combat.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-gray-500">
                      {combat.date.toLocaleString("fr-FR", {
                        dateStyle: "long",
                        timeStyle: "short",
                        timeZone: "Africa/Dakar",
                      })}
                      {combat.lieu ? ` · ${combat.lieu}` : ""}
                    </p>

                    <span className="rounded-full bg-[#f3ead1] px-3 py-1 text-xs font-bold text-[#765719]">
                      {libelleStatut(combat.statut)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-lg font-black">
                    <span>{nomComplet(combat.lutteur1)}</span>
                    <span className="text-[#a17b29]">VS</span>
                    <span>{nomComplet(combat.lutteur2)}</span>
                  </div>

                  {combat.evenement && (
                    <p className="mt-3 text-sm text-gray-600">
                      Événement : <strong>{combat.evenement}</strong>
                    </p>
                  )}

                  <div className="mt-2 grid gap-1 text-sm text-gray-600 sm:grid-cols-2">
                    {combat.promoteur && (
                      <p>Promoteur : {combat.promoteur}</p>
                    )}
                    {combat.diffuseur && (
                      <p>Diffuseur : {combat.diffuseur}</p>
                    )}
                  </div>

                  <p className="mt-3 text-sm text-gray-600">
                    Vainqueur :{" "}
                    <strong>
                      {combat.vainqueur
                        ? nomComplet(combat.vainqueur)
                        : "Non renseigné"}
                    </strong>
                  </p>

                  {combat.resultat && (
                    <p className="mt-1 text-sm text-gray-600">
                      Résultat saisi : {combat.resultat}
                    </p>
                  )}

                  {combat.resultat && (
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      {combat.resultatValide
                        ? "Résultat validé"
                        : "Résultat en attente de validation"}
                    </p>
                  )}

                  {(combat.sourceNom || combat.sourceUrl) && (
                    <div className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-500">
                      <p className="font-semibold">Source de l'information</p>
                      {combat.sourceNom && <p>{combat.sourceNom}</p>}
                      {combat.sourceUrl && (
                        <p className="break-all">{combat.sourceUrl}</p>
                      )}
                    </div>
                  )}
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
