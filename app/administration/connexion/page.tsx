import { login } from "../actions";

export const instant = false;

export default async function ConnexionAdministration({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string; message?: string }>;
}) {
  const { erreur, message } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f2ed] px-5">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <p className="text-5xl font-black italic text-[#b18b36]">CNLS 🇸🇳</p>
          <h1 className="mt-4 text-2xl font-black text-[#123b30]">
            Administration
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Connexion réservée au personnel autorisé.
          </p>
        </div>

        {message === "password_changed" && (
          <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">
            Mot de passe modifié avec succès. Toutes les anciennes sessions ont été révoquées. Connectez-vous avec votre nouveau mot de passe.
          </p>
        )}

        {message === "sessions_revoked" && (
          <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm font-semibold text-green-800">
            Toutes les sessions précédentes ont été révoquées.
          </p>
        )}

        {erreur && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
            Identifiants incorrects ou compte désactivé.
          </p>
        )}

        <form action={login} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-bold">
              Adresse e-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#123b30]"
              placeholder="administration@cnl.sn"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-bold">
              Mot de passe
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#123b30]"
              placeholder="Votre mot de passe"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#123b30] p-4 font-bold text-white hover:bg-[#19513e]"
          >
            Se connecter →
          </button>
        </form>

        <a
          href="/"
          className="mt-6 block text-center text-sm text-[#8b6b2d] hover:underline"
        >
          ← Retour au site CNLS
        </a>
      </div>
    </main>
  );
}
