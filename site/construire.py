"""Assemble modele.html, textes/*.json et img/logos/*.svg en pages HTML prêtes à publier.

Usage : python construire.py
textes/fr.json donne index.html ; textes/en.json donnerait en/index.html, etc.
Aucune dépendance : Python 3 suffit.
"""
import html
import json
import re
import sys
from pathlib import Path

SITE = "https://pcapurro.github.io/website-cv/"  # adresse publique, utilisée pour l'aperçu des liens
PRINCIPALE = "fr"
ICI = Path(__file__).resolve().parent
NBSP = "\u00a0"

# Nom écrit dans les textes -> fichier de img/logos. Un nom absent s'affiche sans logo.
LOGOS = {
    "C++": "cpp", "C": "c", "C#": "csharp", "Unity": "unity",
    "Kotlin": "kotlin", "SDL2": "sdl", "SFML": "sfml", "Git": "git", "Claude Code": "claude", "Codex": "openai", "GitHub Copilot": "copilot", "Java": "java",
    "Spring Boot": "spring", "JavaScript": "javascript",
    "Angular": "angular", "HTML/CSS": "html", "canvas": "html", "Rust": "rust", "Linux": "linux",
    "Docker": "docker", "Bash": "bash", "Assembleur": "assembleur",
    "Blender": "blender", "Cytoscape.js": "cytoscape", "SPARQL": "semantique", "Django": "django",
    "Python": "python", "OCaml": "ocaml", "PowerShell": "powershell", "NGINX": "nginx",
    "WordPress": "wordpress", "MariaDB": "mariadb", "K3s": "k3s", "Vagrant": "vagrant", "Argo CD": "argo",
    "Échecs": "echecs", "Counter-Strike": "counterstrike", "Cinéma": "cinema",
    "React": "react", "TypeScript": "typescript", "Next.js": "nextjs", "Flutter": "flutter",
    "Firebase": "firebase", "OpenGL": "opengl", "GIMP": "gimp", "GitLab": "gitlab", "GitHub": "github",
    "Windows": "windows", "macOS": "macos", "SQL": "sql",
}
AVEC_LOGOS = {"technos", "competences_liste", "competences_phares", "interets_liste"}
PARTIELS = {  # morceaux répétés dans le modèle, appelés par {{>nom}}
    "technos": '<ul class="technos">{{#technos}}<li>{{#logo}}<svg class="logo" aria-hidden="true"><use href="#l-{{.}}"/></svg>{{/logo}}{{nom}}</li>{{/technos}}</ul>',
}


def typo(texte, langue):
    """Pose les espaces insécables du français, pour éviter un « : » seul en début de ligne."""
    if langue == "fr":
        texte = re.sub(r" ([:;?!»])", NBSP + r"\1", texte).replace("« ", "«" + NBSP)
        texte = re.sub(r"\b([Bb]ac) \+ (\d)", rf"\1{NBSP}+{NBSP}\2", texte).replace("RNCP ", "RNCP" + NBSP)
        texte = re.sub(r"(\d) (\d{3}|jours?|semaines?|mois|langues|bits)\b", r"\1" + NBSP + r"\2", texte).replace("42 Nice", f"42{NBSP}Nice").replace("Côte d’Azur", f"Côte{NBSP}d’Azur")
    return texte


def poser_logos(valeur, cle=""):
    """Remplace chaque nom des listes AVEC_LOGOS par le couple nom et logo."""
    if isinstance(valeur, dict):
        return {k: poser_logos(v, k) for k, v in valeur.items()}
    if isinstance(valeur, list):
        if cle in AVEC_LOGOS:
            return [{"nom": nom, "logo": LOGOS.get(nom, "")} for nom in valeur]
        return [poser_logos(v) for v in valeur]
    return valeur


def planche(page):
    """Réunit en symboles SVG les logos que la page utilise, pour qu'ils suivent le thème."""
    symboles = []
    for nom in sorted(set(re.findall(r'href="#l-(\w+)"', page))):
        fichier = ICI / "img" / "logos" / f"{nom}.svg"
        if not fichier.exists():
            sys.exit(f"Logo manquant : {fichier.relative_to(ICI)}")
        balise, corps = re.search(r"(<svg[^>]*>)(.*)</svg>", fichier.read_text(encoding="utf-8"), re.S).groups()
        cadre = re.search(r'viewBox="([^"]+)"', balise)[1]
        corps = re.sub(r'\bid="', f'id="{nom}-', corps)
        corps = re.sub(r'(url\(#|href="#)', rf"\g<1>{nom}-", corps)
        symboles.append(f'<symbol id="l-{nom}" viewBox="{cadre}">{corps}</symbol>')
    return "\n  ".join(symboles)


def chercher(cle, pile):
    if cle == ".":
        return pile[-1]
    for contexte in reversed(pile):
        valeur = contexte
        try:
            for partie in cle.split("."):
                valeur = valeur[int(partie)] if isinstance(valeur, list) else valeur[partie]
            return valeur
        except (KeyError, IndexError, TypeError, ValueError):
            continue
    sys.exit(f"Texte manquant : « {cle} »")


def rendre(modele, pile, langue):
    def section(m):
        valeur = chercher(m[1], pile)
        elements = valeur if isinstance(valeur, list) else [valeur] if valeur else []
        return "".join(rendre(m[2], pile + [e], langue) for e in elements)

    modele = re.sub(r"\{\{#([\w.]+)\}\}(.*?)\{\{/\1\}\}", section, modele, flags=re.S)
    return re.sub(r"\{\{([\w.]+)\}\}", lambda m: html.escape(typo(str(chercher(m[1], pile)), langue)), modele)


def main():
    modele = (ICI / "modele.html").read_text(encoding="utf-8")
    modele = re.sub(r"\{\{>(\w+)\}\}", lambda m: PARTIELS[m[1]], modele)
    langues = {}
    for fichier in sorted((ICI / "textes").glob("*.json")):
        try:
            langues[fichier.stem] = poser_logos(json.loads(fichier.read_text(encoding="utf-8")))
        except json.JSONDecodeError as e:
            sys.exit(f"{fichier.name}, ligne {e.lineno} : JSON invalide ({e.msg})")
    dossier = lambda code: "" if code == PRINCIPALE else f"{code}/"
    for code, textes in langues.items():
        base = "" if code == PRINCIPALE else "../"
        donnees = textes | {
            "site": SITE, "base": base, "url": SITE + dossier(code), "multilingue": len(langues) > 1,
            "alternatives": [{"code": c, "adresse": SITE + dossier(c), "lien": (base + dossier(c)) or "./", "nom_langue": t["nom_langue"]} for c, t in langues.items()],
        }
        page = rendre(modele, [donnees], code)
        sortie = ICI / dossier(code) / "index.html"
        sortie.parent.mkdir(exist_ok=True)
        page = page.replace("<!--logos-->", planche(page))
        page = page.replace("<head>", f"<head>\n<!-- Page générée : ne pas la modifier. Les textes sont dans textes/{code}.json, puis lancer construire.py. -->", 1)
        sortie.write_text(page, encoding="utf-8", newline="\n")
        print("Page construite :", sortie.relative_to(ICI))


if __name__ == "__main__":
    main()
