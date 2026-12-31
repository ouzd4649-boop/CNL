import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminUser } from "@/lib/admin-auth";
import LutteursClient from "./LutteursClient";

export const instant = false;

export default async function GestionLutteurs({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const admin = await getAdminUser();
  if (!admin) redirect("/administration/connexion");

  const [{ message }, lutteurs, ecuries] = await Promise.all([
    searchParams,
    prisma.lutteur.findMany({
      orderBy: { nom: "asc" },
      include: { ecurie: { select: { nom: true } } },
    }),
    prisma.ecurie.findMany({ orderBy: { nom: "asc" } }),
  ]);

  return (
    <LutteursClient
      lutteurs={lutteurs}
      ecuries={ecuries}
      message={message}
    />
  );
}
