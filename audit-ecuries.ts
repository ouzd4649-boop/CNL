import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
  }),
});

const affectations = [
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
    select: { nom: true, prenom: true },
  });

  console.log("\nVÉRIFICATION DES ÉCURIES\n");

  for (const [nomRecherche, ecurie] of affectations) {
    const correspondances = lutteurs.filter((l) =>
      normaliser(l.nom) === normaliser(nomRecherche) ||
      normaliser(`${l.prenom || ""} ${l.nom}`) === normaliser(nomRecherche)
    );

    console.log(
      `${nomRecherche} → ${ecurie} : ${
        correspondances.length
          ? correspondances.map((l) => l.nom).join(", ")
          : "NON TROUVÉ"
      }`
    );
  }

  console.log(`\nTotal de fiches examinées : ${lutteurs.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
