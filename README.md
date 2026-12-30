# Site CV de Patrick Capurro

Site statique : HTML, CSS et JavaScript, sans dépendance.

## Modifier les textes

Aucune construction : les fichiers du dépôt sont ceux du site. Pour voir le résultat, ouvrir `index.html` dans un navigateur.

- **Français** : directement dans `index.html`.
- **Anglais** : dans `i18n/en.js`, à la même clé que l'attribut `data-i18n` de l'élément. Penser à modifier les deux.
- **CV** : `cv/CV-Patrick-Capurro.pdf` en français, `cv/CV-Patrick-Capurro-EN.pdf` en anglais ; le bouton suit la langue du site.

Pour un nouveau texte, ajouter `data-i18n="une.cle"` à l'élément qui ne contient que ce texte, puis la clé dans `i18n/en.js`. Pour un attribut (`alt`, `aria-label`...) : `data-i18n-attr="alt:une.cle"`, avec un « ; » entre plusieurs couples. Un texte sans clé, ou dont la clé manque dans `en.js`, reste en français.

## Langues

Le bouton « FR / EN » de l'en-tête affiche la langue en cours et passe à l'autre sans recharger la page (`js/i18n.js`). Le choix est gardé d'une visite à l'autre, et `?lang=en` dans l'adresse ouvre le site en anglais. Sans choix, le site s'ouvre en français.

## Mettre en ligne (GitHub Pages)

Dans les réglages du dépôt : « Settings > Pages > Deploy from a branch », branche `main`, dossier `/ (root)`. Chaque envoi sur `main` met alors à jour https://pcapurro.github.io/website-cv/. Avec un compte GitHub gratuit, le dépôt doit être public.

Si l'adresse change, la remplacer dans les balises `canonical`, `og:url` et `og:image`, en haut de `index.html`.

## Navigation

Chaque `<section class="etape">` de `index.html` est une page du menu principal (en haut sur ordinateur, en bas sur téléphone). Les pages `double` ont en plus un sous-menu (`class="liste"`) : chaque lien ouvre un élément `class="vue"`, et une seule vue s'affiche à la fois. Le but est que chaque vue tienne dans l'écran, sans défilement : garder des textes courts.

L'adresse suit la navigation : `#echecs` ouvre directement le jeu d'échecs, `#femirys` l'expérience Femirys. Au clavier, gauche et droite changent de page. Sur téléphone, un glissement horizontal fait de même, et les fiches de projet ont une bascule « Présentation / Détails ».

## Pièce d'échecs

À chaque visite, une pièce tirée au hasard sert de logo, de repère dans le menu, d'illustration sur la page Contact et d'icône d'onglet. Le pion est exclu de ce tirage. Dans le menu seulement, la pièce change ensuite à chaque étape, et le pion peut y apparaître. Les six dessins sont les `<symbol class="choix">` en haut de `index.html` : en ajouter un suffit pour qu'il entre dans le tirage. `class="creux"` marque les détails rouges.

Les mêmes pièces, sans le pion, flottent derrière toutes les pages (`class="fond"`). Leur nombre, leur taille et leur durée sont à la fin de `js/site.js`, leur opacité et leur mouvement dans `css/style.css`.

## Damier de l'accueil et de la page Contact

Le fond de l'accueil et celui de la page Contact sont un damier au bord irrégulier, dessiné par `js/site.js` : sa forme change à chaque chargement (donner un nombre fixe à `GRAINE` pour la figer), et `chances` règle le nombre de cases sur les bords. Pour revenir au panneau rouge arrondi, retirer la classe `damier` dans `index.html`.

## Logos

Les logos sont des `<symbol id="l-nom">` en haut de `index.html`, affichés par `<use href="#l-nom"/>`. `currentColor` suit le thème clair ou sombre.

Le logo de POM (`l-pom`) est un simple texte, à remplacer par le vrai logo de l'entreprise.

Le logo SQL (`l-sql`) et les icônes `l-projet_*`, `l-domaine_*` et `l-academique_*` sont de simples dessins, pas des logos officiels. `img/gomoku.svg` reproduit le plateau du jeu, faute de capture dans le dépôt : à remplacer par une vraie capture si possible. Le logo de Femirys (`img/femirys.png`) est celui du site web de l'application, sur fond transparent.

Sources : Devicon et Simple Icons pour les technos, gpigroup.com pour GPI, Wikimedia Commons (domaine public) pour la Fondation SCP. Les marques appartiennent à leurs propriétaires.
