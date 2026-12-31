import "dotenv/config";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const tables = await prisma.$queryRaw<
    { tablename: string }[]
  >`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY tablename
  `;

  console.log("TABLES TROUVÉES :", tables);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
