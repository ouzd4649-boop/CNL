import html
import json
import mimetypes
import re
import subprocess
import time
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError

ROOT = Path(__file__).resolve().parents[1]
DOSSIER = ROOT / "data" / "revue-photos-lutteurs"
IMAGES = DOSSIER / "images"
DOSSIER.mkdir(parents=True, exist_ok=True)
IMAGES.mkdir(parents=True, exist_ok=True)

PSQL = "/Applications/Postgres.app/Contents/Versions/latest/bin/psql"

SQL = """
SELECT COALESCE(
  json_agg(
    json_build_object(
      'id', "id",
      'name', concat_ws(' ', NULLIF(BTRIM("prenom"), ''), "nom"),
      'photo', "photo"
    ) ORDER BY "nom"
  ),
  '[]'::json
)
FROM "Lutteur";
"""

print("Lecture de la liste CNL...")
result = subprocess.run(
    [PSQL, "-h", "localhost", "-p", "5432", "-d", "cnl", "-At", "-c", SQL],
    capture_output=True, text=True
)
if result.returncode != 0:
    raise SystemExit("Erreur de lecture PostgreSQL : " + result.stderr)

lutteurs = json.loads(result.stdout.strip() or "[]")
print(f"{len(lutteurs)} lutteurs trouvés.")

def nettoyer(texte):
    texte = re.sub(r"<[^>]*>", " ", texte or "")
    return html.unescape(re.sub(r"\s+", " ", texte)).strip()

def api_commons(terme):
    params = {
        "action": "query",
        "generator": "search",
        "gsrsearch": terme,
        "gsrnamespace": "6",
        "gsrlimit": "8",
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|mime",
        "iiurlwidth": "480",
        "format": "json",
        "formatversion": "2",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urlencode(params)
    req = Request(url, headers={
        "User-Agent": "CNL-PhotoResearch/1.1 (mailto:direction@nataanguegroup.com)"
    })
    for tentative in range(3):
        try:
            with urlopen(req, timeout=25) as response:
                return json.loads(response.read().decode("utf-8"))
        except HTTPError as erreur:
            if erreur.code not in (429, 503):
                raise

            entete = erreur.headers.get("Retry-After", "")
            attente = int(entete) if entete.isdigit() else 5 * (2 ** tentative)
            attente = max(5, attente)
            print(f"  Wikimedia demande une pause de {attente} secondes.")
            time.sleep(attente)

    raise RuntimeError("Limitation Wikimedia persistante après trois tentatives.")

def rechercher(nom):
    for terme in (f'"{nom}" filetype:bitmap', f"{nom}"):
        try:
            data = api_commons(terme)
            pages = data.get("query", {}).get("pages", [])
            candidats = []

            for page in pages:
                infos = page.get("imageinfo") or []
                if not infos:
                    continue

                info = infos[0]
                if not info.get("mime", "").startswith("image/"):
                    continue

                meta = info.get("extmetadata", {})
                candidats.append({
                    "title": nettoyer(page.get("title")),
                    "thumb": info.get("thumburl") or info.get("url") or "",
                    "page": info.get("descriptionurl") or "",
                    "author": nettoyer(meta.get("Artist", {}).get("value")) or "Non indiqué",
                    "license": nettoyer(meta.get("LicenseShortName", {}).get("value")) or "À vérifier",
                    "licenseUrl": meta.get("LicenseUrl", {}).get("value", ""),
                    "description": nettoyer(meta.get("ImageDescription", {}).get("value")),
                })

            candidats = [
                c for c in candidats if c["thumb"] and c["page"]
            ]
            if candidats:
                return candidats[:2]

        except HTTPError as erreur:
            if erreur.code in (429, 503):
                raise
            print(f"  Erreur HTTP pour {nom}: {erreur}")
        except Exception as erreur:
            print(f"  Recherche à réessayer pour {nom}: {erreur}")
            time.sleep(5)

    return []

def telecharger(candidat, identifiant, numero):
    req = Request(candidat["thumb"], headers={
        "User-Agent": "CNL-PhotoResearch/1.0"
    })
    with urlopen(req, timeout=30) as response:
        contenu = response.read()
        mime = response.headers.get("Content-Type", "").split(";")[0]

    if not mime.startswith("image/"):
        raise ValueError("Le fichier reçu n'est pas une image.")

    ext = mimetypes.guess_extension(mime) or ".jpg"
    if ext == ".jpe":
        ext = ".jpg"

    nom = f"{identifiant}_{numero}{ext}"
    (IMAGES / nom).write_bytes(contenu)
    candidat["localImage"] = f"images/{nom}"

candidats_par_lutteur = []
erreurs = []
sans_photo = 0
deja_avec_photo = 0
total_images = 0

for numero, lutteur in enumerate(lutteurs, start=1):
    nom = (lutteur.get("name") or "").strip()
    identifiant = str(lutteur["id"])

    if lutteur.get("photo"):
        deja_avec_photo += 1
        continue

    sans_photo += 1
    print(f"[{numero}/{len(lutteurs)}] Recherche : {nom}")

    try:
        candidats = rechercher(nom)
        telecharges = []

        for index, candidat in enumerate(candidats, start=1):
            try:
                telecharger(candidat, identifiant, index)
                telecharges.append(candidat)
                total_images += 1
            except Exception as erreur:
                print(f"  Image non téléchargée : {erreur}")

        candidats_par_lutteur.append({
            "id": identifiant,
            "name": nom,
            "candidates": telecharges,
        })

        if not telecharges:
            print("  Aucun candidat téléchargé.")
        else:
            print(f"  {len(telecharges)} image(s) candidate(s).")

    except HTTPError as erreur:
        if erreur.code in (429, 503):
            print("Arrêt du traitement pour respecter la limite Wikimedia.")
            erreurs.append({"name": nom, "error": str(erreur)})
            break
        erreurs.append({"name": nom, "error": str(erreur)})
        candidats_par_lutteur.append({
            "id": identifiant, "name": nom, "candidates": []
        })

    time.sleep(2.0)

(DOSSIER / "resultats.json").write_text(
    json.dumps(candidats_par_lutteur, ensure_ascii=False, indent=2),
    encoding="utf-8"
)

def echapper(valeur):
    return html.escape(str(valeur or ""))

blocs = []
avec_images = 0

for lutteur in candidats_par_lutteur:
    candidats = lutteur["candidates"]
    if candidats:
        avec_images += 1
    cartes = []

    for c in candidats:
        cartes.append(f"""
        <article class="photo">
          <img src="{echapper(c['localImage'])}" alt="">
          <h3>{echapper(c['title'])}</h3>
          <p><b>Auteur :</b> {echapper(c['author'])}</p>
          <p><b>Licence :</b> {echapper(c['license'])}</p>
          <p>{echapper(c['description'])}</p>
          <p><a href="{echapper(c['page'])}" target="_blank">Voir la source originale</a></p>
          {f'<p><a href="{echapper(c["licenseUrl"])}" target="_blank">Consulter la licence</a></p>' if c['licenseUrl'] else ''}
        </article>
        """)

    if not cartes:
        cartes = ['<p class="vide">Aucune image trouvée automatiquement.</p>']

    blocs.append(f"""
      <section class="lutteur">
        <h2>{echapper(lutteur['name'])}</h2>
        <p class="identifiant">ID CNL : {echapper(lutteur['id'])}</p>
        <div class="grille">{''.join(cartes)}</div>
      </section>
    """)

page = f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CNL — Vérification des photos</title>
<style>
body{{font-family:Arial,sans-serif;background:#f1f2ed;color:#173b30;margin:0;padding:24px}}
header{{background:#123b30;color:white;padding:24px;border-radius:14px;margin-bottom:24px}}
h1{{color:#dfbd62}}.lutteur{{background:white;padding:18px;border-radius:12px;margin:18px 0}}
.identifiant{{font-size:11px;color:#777}}.grille{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}}
.photo{{border:1px solid #ddd;border-radius:10px;padding:12px;overflow-wrap:anywhere}}
.photo img{{width:100%;height:220px;object-fit:contain;background:#eee;border-radius:8px}}
.photo h3{{font-size:14px}}.photo p{{font-size:12px}}
a{{color:#145c9e}}.vide{{color:#987}}
</style>
</head>
<body>
<header>
<h1>CNL — Revue des photos des lutteurs</h1>
<p>Lutteurs sans photo : {sans_photo}</p>
<p>Lutteurs avec au moins un candidat : {avec_images}</p>
<p>Images téléchargées pour vérification : {total_images}</p>
<p>Fiches déjà pourvues d'une photo et ignorées : {deja_avec_photo}</p>
<p>Cette page est un outil de contrôle. Aucune fiche du CNL n'a été modifiée.</p>
</header>
{''.join(blocs)}
</body>
</html>"""

(DOSSIER / "index.html").write_text(page, encoding="utf-8")

print("\nRECHERCHE TERMINÉE")
print(f"Lutteurs consultés : {sans_photo}")
print(f"Lutteurs avec candidats : {avec_images}")
print(f"Images téléchargées : {total_images}")
print(f"Fiches déjà illustrées ignorées : {deja_avec_photo}")
print(f"Erreurs de recherche : {len(erreurs)}")
print(f"Rapport : {DOSSIER / 'index.html'}")
print("Aucune donnée PostgreSQL n'a été modifiée.")
