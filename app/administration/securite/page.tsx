import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/admin-auth";
import { changerMotDePasse } from "../actions";

export const instant = false;

export default async function SecuriteCompte({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const admin = await getAdminUser();

  if (!admin) redirect("/administration/connexion");

  const { message } = await searchParams;

  const erreurs: Record<string, string> = {
    invalid_fields: "Veuillez remplir correctement tous les champs.",
    weak_password: "Le nouveau mot de passe doit contenir au moins 12 caractères.",
    password_mismatch: "Les deux nouveaux mots de passe ne correspondent pas.",
    same_password: "Le nouveau mot de passe doit être différent de l'ancien.",
    current_password_invalid: "Le mot de passe actuel est incorrect.",
    retry: "La modification n'a pas pu être effectuée. Réessayez.",
  };

  return (
    <main className="min-h-screen bg-[#f1f2ed] text-[#173b30]">
      <header className="bg-[#123b30] p-6 text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <div>
            <p className="text-3xl font-black text-[#dfbd62]">CNLS</p>
            <p className="text-xs tracking-widest">SÉCURITÉ DU COMPTE</p>
          </div>

          <Link
            href="/administration"
            className="rounded-lg border border-[#dfbd62] px-4 py-3 text-sm font-bold text-[#dfbd62]"
          >
            Tableau de bord
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#987321]">
          Compte administrateur
        </p>

        <h1 className="mt-2 text-3xl font-black">
          Sécurité du compte
        </h1>

        <p className="mt-2 text-gray-600">
          Modifier le mot de passe de {admin.email}.
        </p>

        {message && erreurs[message] && (
          <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm font-semibold text-red-800">
            {erreurs[message]}
          </div>
        )}

        <div className="mt-7 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black">
            Changer le mot de passe
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Votre nouveau mot de passe doit contenir au moins 12 caractères.
          </p>

          <form action={changerMotDePasse} className="mt-6 space-y-5">
            <div>
              <label htmlFor="motDePasseActuel" className="block text-sm font-bold">
                Mot de passe actuel
              </label>
              <input
                id="motDePasseActuel"
                name="motDePasseActuel"
                type="password"
                autoComplete="current-password"
                maxLength={256}
                required
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label htmlFor="nouveauMotDePasse" className="block text-sm font-bold">
                Nouveau mot de passe
              </label>
              <input
                id="nouveauMotDePasse"
                name="nouveauMotDePasse"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={256}
                required
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div>
              <label htmlFor="confirmation" className="block text-sm font-bold">
                Confirmer le nouveau mot de passe
              </label>
              <input
                id="confirmation"
                name="confirmation"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={256}
                required
                className="mt-2 w-full rounded-lg border border-gray-300 p-3"
              />
            </div>

            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
              Après la modification, toutes les sessions administrateur seront révoquées, y compris celle de cet appareil. Vous devrez vous reconnecter avec le nouveau mot de passe.
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#123b30] px-6 py-4 font-bold text-white hover:bg-[#19513e]"
            >
              Modifier le mot de passe
            </button>
          </form>
        </div>

        <p className="mt-6 text-xs text-gray-500">
          Connecté en tant que {admin.nom}.
        </p>
      </section>
    </main>
  );
}
