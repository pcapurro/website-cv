# Site CV de Patrick Capurro

Site statique : HTML, CSS et JavaScript, sans dépendance.

## Modifier les textes

1. Modifier `textes/fr.json`.
2. Lancer `python construire.py`, qui régénère `index.html`.

Ne pas modifier `index.html` à la main : il est écrasé à chaque construction. La structure est dans `modele.html`, les styles dans `css/style.css`.

## Mettre en ligne (GitHub Pages)

Le site est publié à l'adresse https://pcapurro.github.io/website-cv/ par `.github/workflows/pages.yml` : chaque envoi sur `main` met en ligne le contenu du dossier `site/`.

Une seule fois, dans les réglages du dépôt : « Settings > Pages > Source », choisir « GitHub Actions ». Avec un compte GitHub gratuit, le dépôt doit être public.

Si l'adresse change, modifier `SITE` en haut de `construire.py`, puis relancer `python construire.py`.

## Navigation

Chaque `<section class="etape">` de `modele.html` est une page du menu principal (en haut sur ordinateur, en bas sur téléphone). Les pages `double` ont en plus un sous-menu (`class="liste"`) : chaque lien ouvre un élément `class="vue"`, et une seule vue s'affiche à la fois. Le but est que chaque vue tienne dans l'écran, sans défilement : garder des textes courts.

L'adresse suit la navigation : `#echecs` ouvre directement le jeu d'échecs, `#femirys` l'expérience Femirys. Au clavier, gauche et droite changent de page. Sur téléphone, un glissement horizontal fait de même, et les fiches de projet ont une bascule « Présentation / Détails ».

## Pièce d'échecs

À chaque visite, une pièce tirée au hasard sert de logo, de repère dans le menu, d'illustration sur la page Contact et d'icône d'onglet. Le pion est exclu de ce tirage. Dans le menu seulement, la pièce change ensuite à chaque étape, et le pion peut y apparaître. Les six dessins sont les `<symbol class="choix">` en haut de `modele.html` : en ajouter un suffit pour qu'il entre dans le tirage. `class="creux"` marque les détails rouges.

Les mêmes pièces, sans le pion, flottent derrière toutes les pages (`class="fond"`). Leur nombre, leur taille et leur durée sont à la fin de `js/site.js`, leur opacité et leur mouvement dans `css/style.css`.

## Damier de l'accueil et de la page Contact

Le fond de l'accueil et celui de la page Contact sont un damier au bord irrégulier, dessiné par `js/site.js` : sa forme change à chaque chargement (donner un nombre fixe à `GRAINE` pour la figer), et `chances` règle le nombre de cases sur les bords. Pour revenir au panneau rouge arrondi, retirer la classe `damier` dans `modele.html`, puis reconstruire.

## Logos

Les logos sont dans `img/logos/`. La table `LOGOS` de `construire.py` relie un nom écrit dans les textes (par exemple `"C++"`) à son fichier. Un nom absent de la table s'affiche sans logo. Dans un SVG, `currentColor` suit le thème clair ou sombre.

`pom.svg` est un simple texte, à remplacer par le vrai logo de l'entreprise.

`sql.svg` et les icônes `projet_*`, `domaine_*` et `academique_*` sont de simples dessins, pas des logos officiels. `img/gomoku.svg` reproduit le plateau du jeu, faute de capture dans le dépôt : à remplacer par une vraie capture si possible. Le logo de Femirys (`img/femirys.png`) est celui du site web de l'application, sur fond transparent.

Sources : Devicon et Simple Icons pour les technos, gpigroup.com pour GPI, Wikimedia Commons (domaine public) pour la Fondation SCP. Les marques appartiennent à leurs propriétaires.

## Ajouter l'anglais

Copier `textes/fr.json` en `textes/en.json`, mettre `"langue": "en"`, `"locale": "en_GB"`, `"nom_langue": "English"`, traduire les valeurs, puis relancer `python construire.py`. La page est créée dans `en/` et les liens entre langues apparaissent en bas de page.
