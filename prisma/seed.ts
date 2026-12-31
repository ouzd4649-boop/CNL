
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Préparation de la base CNL...");

  const lutteurs = [
    // Les 13 lutteurs principaux
    "Sa Thiès",
    "Siteu",
    "Franc",
    "Reug Reug",
    "Ada Fass",
    "Balla Gaye 2",
    "Modou Lô",
    "Eumeu Sène",
    "Boy Niang 2",
    "Ama Baldé",
    "Lac de Guiers 2",
    "Gris Bordeaux",
    "Diop 2",

    // Autres lutteurs avec écurie identifiée
    "Thiatou Yoff",
    "Tyson 2",
    "Tony Jr",
    "Domou Dangou",
    "Bulldozer",
    "Gris 2",
    "Boy Sine",
    "Forza 2",
    "Damel du Cayor",
    "Bouba",
    "Alliance Diène",
    "Siteu Walo",
    "Siteu bou Yarakh",
    "Raam Daan 2",
    "Pithosse",
    "Usine Technique",
    "Assane Gaïndé",

    // A
    "Abou Ndiassé 2",
    "Abdourahmane Ndiaye Falang",
    "Ada Boy Baol",
    "Akon",
    "Alboury",
    "Alboury Kay Bakh",
    "Alioune Sèye",
    "Alioune Sèye 2",
    "Alioune Sèye Junior",
    "Alliance Baldé",
    "Amanekh",
    "Assurance",
    "Auguste",

    // B
    "Baba Diakhal",
    "Babou Sarr",
    "Balla Bèye 1",
    "Balla Bèye 2",
    "Baboye",
    "Balla Diouf",
    "Balla Gaye 1",
    "Bateau 2",
    "Bathie Séras",
    "Batika",
    "Batista 2",
    "Baye Mandione",
    "Bazooka",
    "Bébé Ama",
    "Bébé Diène",
    "Bébé Gouye Gui",
    "Bébé Kharagne",
    "Bébé Saloum",
    "Bébé Talfa",
    "Bombardier",
    "Boy Bambara",
    "Boy Faye",
    "Boy Jules",
    "Boye Faye",
    "Boye Socé",
    "Boy Kaïré",
    "Boy Nar Fall",
    "Boy Yeumbeul",

    // C
    "Cheikh Bou Walo",
    "Cheikhou Diène",
    "Cheikh Tidiane Niang",
    "Cobra 2",
    "Coly Faye",
    "Coly Faye 2",

    // D
    "Déranger",
    "Diamé Ndag",
    "Diam Terry",
    "Diène Kaïré",
    "Djiné Bou Ndaw",
    "Djily Mbaye",
    "Double Less 2",
    "Doudou Sané",
    "Doumboul",

    // E à J
    "Elhadj Ndiaye",
    "Elton",
    "Fambouda",
    "Fils de Balla",
    "Fils de Batling",
    "Fils de BM",
    "Fils de Katy",
    "Fodé Doussouba",
    "Forza",
    "Gamou Guèye",
    "Garga Mbossé",
    "Général Bou Fass",
    "Général Malika",
    "Gora Sock",
    "Gouye Gui",
    "Guiro Séras",
    "Ibou Afia 2",
    "Ibou Ndaffa",
    "Ibou Ndiaye Eubeuly",
    "Jackson Junior",
    "Jacob Baldé",
    "Jaguar",
    "Joe Technique 2",
    "Jordan",
    "Jules Baldé",

    // K et L
    "Kaw Cissé",
    "Khadim Ndiaye",
    "Khadim Ndiaye 2",
    "Khadim Sarr",
    "Kherou Ngor",
    "Kirikou",
    "Lamine Petit Séle",
    "Lang Sané",
    "Laye Pythagore",
    "Libidor",
    "Liss Ndiago",

    // M
    "Malal Ndiaye",
    "Malaw Séras",
    "Malick Niang",
    "Mama Lamine",
    "Mame Balla",
    "Mame Balla 2",
    "Mame Gorgui Ndiaye",
    "Manga 2",
    "Marley",
    "Mbagnick Kaïré",
    "Mbaye Gouye Gui",
    "Mbaye Ordi",
    "Mbaye Tine 2",
    "Mbaye Tine Junior",
    "Milkzo",
    "Modou Anta",
    "Modou Dia",
    "Mohamed Ali",
    "Mohamed Ndao Tyson",
    "Mor Kang Kang",
    "Mor Yékini",
    "Moussa Ndoye",
    "Moustapha Guèye",

    // N et O
    "Narou Sogas",
    "Ndiakhass Gui",
    "Ndiol Walo",
    "Ness 2",
    "Ngagne Sène",
    "Niakh Diarignou",
    "Niang Ballo",
    "Niokhor Alias Diène",
    "Odinga",
    "Ordinateur",
    "Ousmane Diop",
    "Ouza Sow",
    "Ouz Diarèkh",

    // P à R
    "Pakala",
    "Papa Bari Bari",
    "Papa Boy Djiné",
    "Papa Kane 2",
    "Papa Sow",
    "Pape Mbaye 2 Fadam",
    "Pape Mbaye 2 Keur Massar",
    "Pape Mor Lô",
    "Pape Sène",
    "Paul Maurice",
    "Paul Maurice 2",
    "Petit Lô",
    "Pokola Baldé",
    "Prince",
    "Quench",
    "Reug Reug",
    "Robert Diouf",

    // S
    "Sa Cadior 2",
    "Saloum Saloum",
    "Sangue",
    "Seck Ndaanane",
    "Séle Thiadiaye",
    "Serigne Ndiaye",
    "Sèye Diambar",
    "Seyni Bargny",
    "Simel Faye",
    "Siteu Bou Ngor",
    "Sokh",
    "Sokh Sokh",
    "Souleye Dop",
    "Souleye Gaïndé",
    "Soura",

    // T à W
    "Talfa",
    "Tapha Guèye 2",
    "Tapha Leer 2",
    "Thiaat Boy Bambara",
    "Thiatou Daouda Fall",
    "Thiatou Djolof",
    "Thieb Joal",
    "Thionou Gal",
    "Tidiane Faye",
    "Tigo Kharitou Yayam",
    "Tonnerre",
    "Tony Junior",
    "Toubabou Dior",
    "Trompeur",
    "Wouly",
    "Wouly 2",

    // Y et Z
    "Yawou Dial",
    "Yékini",
    "Yékini Junior",
    "Youssou Ndour",
    "Zale Lô",
    "Zambala",
    "Zarco",
    "Ziza",
    "Zoss",
  ];

  let ajoutes = 0;
  let dejaPresents = 0;

  for (const nom of lutteurs) {
    const existant = await prisma.lutteur.findFirst({
      where: { nom },
    });

    if (existant) {
      dejaPresents++;
      continue;
    }

    await prisma.lutteur.create({
      data: {
        nom,
        statut: "A_CONFIRMER",
        verification: false,
        source: "Liste initiale CNL",
      },
    });

    ajoutes++;
  }

  const total = await prisma.lutteur.count();

  console.log("Importation terminée !");
  console.log("Nouveaux lutteurs ajoutés :", ajoutes);
  console.log("Déjà présents :", dejaPresents);
  console.log("Total dans la base :", total);
}

main()
  .catch((error) => {
    console.error("Erreur pendant l'importation :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
