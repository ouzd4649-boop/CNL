import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

async function main() {
  const nom = "ousmane02";
  const email = "ojallow119@gmail.com";

  const password = process.env.CNL_ADMIN_PASSWORD || "";
  const confirmation = process.env.CNL_ADMIN_PASSWORD_CONFIRM || "";

  if (password.length < 12) {
    throw new Error("Mot de passe trop court : 12 caractères minimum.");
  }

  if (password !== confirmation) {
    throw new Error("Les mots de passe ne correspondent pas.");
  }

  const existant = await prisma.utilisateur.findUnique({
    where: { email },
  });

  if (existant) {
    throw new Error("Ce compte existe déjà. Aucun compte modifié.");
  }

  await prisma.utilisateur.create({
    data: {
      nom,
      email,
      motDePasse: await hashPassword(password),
      role: "ADMIN",
      actif: true,
    },
  });

  console.log("COMPTE ADMINISTRATEUR CRÉÉ AVEC SUCCÈS");
  console.log("Identifiant :", nom);
  console.log("E-mail :", email);
  console.log("Rôle : ADMIN");
}

main()
  .catch((error) => {
    console.error("ERREUR :", error.message || error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
