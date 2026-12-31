import { prisma } from "@/lib/prisma";
import ClassementClient from "./ClassementClient";

export const instant = false;

export default async function Accueil() {
  const [lutteurs, combatsTotal, ecuriesTotal, lutteursVerifies] =
    await Promise.all([
      prisma.lutteur.findMany({
        orderBy: { nom: "asc" },
        select: {
          id: true,
          nom: true,
          prenom: true,
          surnom: true,
          region: true,
          photo: true,
          statut: true,
          verification: true,
          ecurie: {
            select: { nom: true },
          },
        },
      }),
      prisma.combat.count(),
      prisma.ecurie.count(),
      prisma.lutteur.count({
        where: {
          verification: true,
          statut: { not: "A_CONFIRMER" },
        },
      }),
    ]);

  return (
    <ClassementClient
      lutteurs={lutteurs}
      combatsTotal={combatsTotal}
      ecuriesTotal={ecuriesTotal}
      lutteursVerifies={lutteursVerifies}
    />
  );
}
