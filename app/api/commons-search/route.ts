import { NextRequest, NextResponse } from "next/server";
import { getAdminUser } from "@/lib/admin-auth";


function nettoyerTexte(value?: string) {
  return (value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET(request: NextRequest) {
  const admin = await getAdminUser();

  if (!admin) {
    return NextResponse.json(
      { error: "Connexion administrateur requise." },
      { status: 401 }
    );
  }

  const q = request.nextUrl.searchParams.get("q")?.trim() || "";

  if (q.length < 2 || q.length > 150) {
    return NextResponse.json(
      { error: "Recherche invalide." },
      { status: 400 }
    );
  }

  const url = new URL("https://commons.wikimedia.org/w/api.php");

  url.search = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${q} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url|extmetadata|mime",
    iiurlwidth: "640",
    format: "json",
    formatversion: "2",
  }).toString();

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "CNL-Wrestling-Directory/1.0",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Wikimedia est temporairement indisponible." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const pages = data.query?.pages || [];

    const results = pages.flatMap((page: any) => {
      const info = page.imageinfo?.[0];

      if (!info || !info.mime?.startsWith("image/")) {
        return [];
      }

      const metadata = info.extmetadata || {};

      return [{
        title: nettoyerTexte(page.title),
        thumbUrl: info.thumburl || info.url || "",
        pageUrl: info.descriptionurl || "",
        author: nettoyerTexte(metadata.Artist?.value) || "Auteur non indiqué",
        license: nettoyerTexte(metadata.LicenseShortName?.value) || "Licence non indiquée",
        licenseUrl: metadata.LicenseUrl?.value || "",
        description: nettoyerTexte(metadata.ImageDescription?.value),
      }];
    }).filter((item: any) => item.thumbUrl && item.pageUrl);

    return NextResponse.json({ results });
  } catch (error) {
    console.error("[CNL] Erreur de recherche Wikimedia :", error);

    return NextResponse.json(
      { error: "Impossible de contacter Wikimedia." },
      { status: 502 }
    );
  }
}
