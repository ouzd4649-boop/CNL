import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

const affectations: [string, string][] = [
  ["Sa Thiès", "Balla Gaye"],
  ["Siteu", "Lansar"],
  ["Franc", "Jambaar Wrestling Academy"],
  ["Reug Reug", "Thiaroye"],
  ["Ada Fass", "Fass Benno"],
  ["Balla Gaye 2", "Balla Gaye"],
  ["Modou Lô", "Rock Énergie"],
  ["Eumeu Sène", "Tay Shinger"],
  ["Boy Niang 2", "Boy Niang"],
  ["Ama Baldé", "Falaye Baldé"],
  ["Lac de Guiers 2", "Walo"],
  ["Gris Bordeaux", "Fass"],
  ["Diop 2", "Yeumbeul Marin"],
  ["Thiatou Yoff", "Yoff"],
  ["Tyson 2", "Tay Shinger"],
  ["Tony Jr", "Djender Falang"],
  ["Domou Dangou", "Songane Guèye"],
  ["Bulldozer", "Malika Mbollo"],
  ["Gris 2", "Fass"],
  ["Boy Sine", "Rock Énergie"],
  ["Forza 2", "Balla Gaye"],
  ["Damel du Cayor", "Double Less"],
  ["Bouba", "Yeumbeul Marin"],
  ["Alliance Diène", "Soumbédioune"],
  ["Siteu Walo", "Djimbory"],
  ["Siteu bou Yarakh", "Yarakh"],
  ["Raam Daan 2", "Baol"],
  ["Pithosse", "Lébougui"],
  ["Usine Technique", "Kaye Bakh"],
  ["Assane Gaïndé", "Beugue Sa Wadiour Thiès"],
];

function normaliser(texte: string) {
  return texte.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function main() {
  const lutteurs = await prisma.lutteur.findMany({
    select: {
      id: true,
      nom: true,
      prenom: true,
      ecurieId: true,
    },
  });

  const associations = affectations.map(([nomRecherche, nomEcurie]) => {
    const trouves = lutteurs.filter((l) =>
      normaliser(l.nom) === normaliser(nomRecherche) ||
      normaliser(`${l.prenom || ""} ${l.nom}`) === normaliser(nomRecherche)
    );

    if (trouves.length !== 1) {
      throw new Error(
        `${nomRecherche} : ${trouves.length} correspondance(s). Aucun enregistrement effectué.`
      );
    }

    if (trouves[0].ecurieId) {
      throw new Error(
        `${nomRecherche} possède déjà une écurie. Aucun rattachement automatique effectué.`
      );
    }

    return {
      lutteurId: trouves[0].id,
      nomLutteur: nomRecherche,
      nomEcurie,
    };
  });

  if (new Set(associations.map((a) => a.lutteurId)).size !== associations.length) {
    throw new Error("Un même lutteur apparaît plusieurs fois. Aucun enregistrement effectué.");
  }

  const resultat = await prisma.$transaction(async (tx) => {
    const identifiants = new Map<string, string>();
    let ecuriesCreees = 0;

    const nomsEcuries = [...new Set(affectations.map(([, e]) => e))];

    for (const nom of nomsEcuries) {
      const existante = await tx.ecurie.findFirst({
        where: { nom },
      });

      const ecurie = existante ?? await tx.ecurie.create({
        data: { nom },
      });

      if (!existante) ecuriesCreees++;
      identifiants.set(nom, ecurie.id);
    }

    for (const association of associations) {
      const ecurieId = identifiants.get(association.nomEcurie);

      if (!ecurieId) {
        throw new Error(`Identifiant d'écurie introuvable : ${association.nomEcurie}`);
      }

      await tx.lutteur.update({
        where: { id: association.lutteurId },
        data: { ecurieId },
      });
    }

    return {
      ecuriesCreees,
      lutteursRattaches: associations.length,
    };
  });

  console.log("ENREGISTREMENT TERMINÉ");
  console.log("Nouvelles écuries :", resultat.ecuriesCreees);
  console.log("Lutteurs rattachés :", resultat.lutteursRattaches);
}

main()
  .catch((erreur) => {
    console.error("ERREUR :", erreur.message || erreur);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
