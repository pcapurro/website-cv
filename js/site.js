// Étapes, liste des projets, thème, boutons animés, copie de l'adresse et fond animé.
{
  const racine = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)');

  /* Navigation : une étape visible à la fois, et un projet à la fois dans la liste des projets.
     L'adresse fait foi (#projets, #echecs...), donc les liens directs et le bouton retour marchent. */
  const contenu = document.querySelector('#contenu');
  const etapes = [...document.querySelectorAll('.etape')];
  const cases = [...document.querySelectorAll('.menu a')];
  const pion = document.querySelector('.pion');
  const etroit = matchMedia('(max-width: 900px)');
  let rang = -1, passage = 0;

  // Sur téléphone, les barres du navigateur se replient pendant le défilement et l'écran change de hauteur (Firefox iOS).
  // La mise en page garde la plus petite hauteur vue ; elle n'est recalculée que si la largeur change (rotation).
  const tactile = matchMedia('(pointer: coarse)');
  let largeur = 0, hauteur = 0;
  const caler = () => {
    const l = racine.clientWidth, h = innerHeight;
    if (tactile.matches && l === largeur && (h >= hauteur || visualViewport?.scale > 1.05)) return;
    largeur = l; hauteur = h;
    racine.style.setProperty('--vh', `${h / 100}px`);
    racine.style.setProperty('--bas', getComputedStyle(document.body).paddingBottom);
    racine.classList.toggle('court', h <= 760);
  };
  caler();
  addEventListener('resize', caler);

  // À chaque changement d'étape, le repère du menu devient une autre pièce. Le logo et la page Contact gardent la leur.
  const pieces = [...document.querySelectorAll('.choix')].map(s => `#${s.id}`);
  let piece = document.querySelector('#piece use').getAttribute('href');
  const changerPiece = () => {
    const autres = pieces.filter(p => p !== piece);
    piece = autres[Math.floor(Math.random() * autres.length)];
    pion.querySelector('use').setAttribute('href', piece);
  };

  // Le pion rouge se cale sur l'étape active : tout le lien sur ordinateur, l'icône seule sur téléphone.
  const placerPion = () => {
    const a = cases[rang], c = etroit.matches ? a.querySelector('.signe') : a;
    const r = c.getBoundingClientRect(), n = pion.parentElement.getBoundingClientRect();
    Object.assign(pion.style, { transform: `translate(${r.left - n.left}px,${r.top - n.top}px)`, width: `${r.width}px`, height: `${r.height}px` });
  };

  const montrer = () => {
    const cible = document.getElementById(location.hash.slice(1)) ?? etapes[0];
    // Une adresse hors des étapes (#contenu, le lien d'évitement) ne change rien ; à l'ouverture, elle mène à l'accueil.
    const etape = cible.closest('.etape') ?? (rang < 0 ? etapes[0] : null);
    if (!etape) return;
    const nouveau = etapes.indexOf(etape), change = nouveau !== rang, premier = rang < 0, tour = ++passage;

    // Le menu répond d'abord ; la page change deux images plus tard, une fois le glissement du repère lancé.
    if (change) {
      racine.style.setProperty('--sens', nouveau > rang ? 1 : -1);
      rang = nouveau;
      cases.forEach((a, i) => (i === rang ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
      placerPion();
      if (!premier) {
        changerPiece();
        if (!calme.matches) pion.firstElementChild.animate(
          [{ transform: 'none' }, { transform: 'translateY(-35%) scale(1.2) rotate(8deg)' }, { transform: 'none' }],
          { duration: 350, easing: 'ease-in-out' });
      }
    }
    const suite = () => { if (tour === passage) afficher(cible, etape, change, premier); };
    if (change && !premier) requestAnimationFrame(() => requestAnimationFrame(suite)); else suite();
  };

  const afficher = (cible, etape, change, premier) => {
    // La page Projets a deux volets : sans précision dans l'adresse, le dernier consulté reste affiché.
    const volets = [...etape.querySelectorAll('.volet')];
    const volet = cible.closest('.volet') ?? volets.find(v => !v.hidden) ?? etape;
    const vues = [...volet.querySelectorAll('.vue')];
    const vue = cible.closest('.vue') ?? vues.find(v => !v.hidden);

    etapes.forEach(e => { e.hidden = e !== etape; });
    volets.forEach(v => { v.hidden = v !== volet; });
    vues.forEach(v => { v.hidden = v !== vue; });
    for (const p of etape.querySelectorAll('[data-volet]')) p.hidden = p.dataset.volet !== volet.id;
    for (const a of etape.querySelectorAll('.genres a')) a.hash === `#${volet.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    for (const a of volet.querySelectorAll('.liste a')) {
      if (a.hash === `#${vue.id}`) {
        a.setAttribute('aria-current', 'true');
        // Sur téléphone, le sous-menu défile : l'onglet choisi vient au centre.
        const barre = a.parentElement;
        barre.scrollTo({ left: a.offsetLeft - (barre.clientWidth - a.offsetWidth) / 2, behavior: change || calme.matches ? 'auto' : 'smooth' });
      } else a.removeAttribute('aria-current');
    }

    if (change) {
      scrollTo(0, 0);
      if (!premier) etape.focus({ preventScroll: true });
    }
  };

  const volets = [...document.querySelectorAll('.volet')];
  volets.forEach((v, i) => { v.hidden = i > 0; });
  for (const e of [...etapes, ...volets]) [...e.querySelectorAll('.vue')].forEach((v, i) => { v.hidden = i > 0; });
  pion.hidden = false;
  racine.classList.add('pret');
  montrer();
  addEventListener('resize', placerPion);
  document.addEventListener('langue', placerPion); // les noms du menu changent de largeur (voir i18n.js)
  document.fonts?.ready.then(placerPion);
  requestAnimationFrame(() => requestAnimationFrame(() => pion.classList.add('mobile')));
  addEventListener('hashchange', montrer);

  const avancer = pas => {
    const e = etapes[rang + pas];
    if (e) location.hash = e.id;
  };

  // Clavier : gauche et droite changent d'étape.
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.target.closest('pre')) return;
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (pas) { e.preventDefault(); avancer(pas); }
  });

  // Safari et Firefox iOS n'appliquent :active que si la page écoute le toucher.
  document.addEventListener('touchstart', () => {}, { passive: true });

  // Tactile : glisser vers la gauche ou la droite change d'étape.
  let doigt = null;
  contenu.addEventListener('touchstart', e => {
    // Les bords sont laissés au geste « retour » du téléphone, et rien ne se passe pendant un zoom.
    const t = e.touches[0], bord = t.clientX < 28 || t.clientX > innerWidth - 28;
    doigt = e.touches.length === 1 && !bord && !(visualViewport?.scale > 1.05) && !e.target.closest('pre, .liste') ? t : null;
  }, { passive: true });
  contenu.addEventListener('touchend', e => {
    if (!doigt) return;
    const dx = e.changedTouches[0].clientX - doigt.clientX, dy = e.changedTouches[0].clientY - doigt.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) avancer(dx < 0 ? 1 : -1);
    doigt = null;
  }, { passive: true });

  // Sur téléphone, une fiche de projet montre soit sa présentation, soit ses détails, pour tenir dans l'écran.
  const bascule = document.querySelector('.bascule');
  bascule.hidden = false;
  bascule.addEventListener('click', e => {
    const choisi = e.target.closest('button');
    if (!choisi) return;
    for (const b of bascule.children) b.setAttribute('aria-pressed', b === choisi);
    bascule.parentElement.classList.toggle('fouille', choisi === bascule.lastElementChild);
  });

  document.querySelector('.theme').addEventListener('click', () => {
    racine.dataset.theme = racine.dataset.theme === 'dark' ? 'light' : 'dark';
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(racine).getPropertyValue('--fond').trim();
    try { localStorage.setItem('theme', racine.dataset.theme); } catch {}
  });

  // La couleur d'un bouton part de l'endroit où le curseur entre, et se retire là où il sort.
  for (const bouton of document.querySelectorAll('.bouton')) {
    const placer = e => {
      const r = bouton.getBoundingClientRect();
      bouton.style.setProperty('--x', `${e.clientX - r.left}px`);
      bouton.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    bouton.addEventListener('pointerenter', placer);
    bouton.addEventListener('pointerleave', placer);
  }

  // À la souris, les fenêtres de l'accueil suivent légèrement le pointeur.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calme.matches) {
    const affiche = document.querySelector('.ouverture');
    affiche.addEventListener('pointermove', e => {
      const r = affiche.getBoundingClientRect();
      affiche.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      affiche.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    affiche.addEventListener('pointerleave', () => {
      affiche.style.setProperty('--mx', 0);
      affiche.style.setProperty('--my', 0);
    });
  }

  const copier = document.querySelector('#copier');
  if (navigator.clipboard) {
    const [invite, merci] = copier.children;
    let minuteur;
    copier.hidden = false;
    copier.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText('patrick.capurro.dev@gmail.com'); } catch { return; }
      invite.hidden = true; merci.hidden = false;
      clearTimeout(minuteur);
      minuteur = setTimeout(() => { invite.hidden = false; merci.hidden = true; }, 2500);
    });
  }

  // Accueil et Contact : un damier plein derrière le texte, dont les cases manquent ou débordent sur les bords.
  for (const damier of document.querySelectorAll('.damier')) {
    const GRAINE = Math.random() * 1000; // une forme différente à chaque chargement ; un nombre fixe la fige
    const pleins = [...damier.children].filter(e => !e.matches('.fenetres')); // textes et pièce blanche : toujours sur des cases
    const dessin = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    dessin.setAttribute('class', 'cases');
    dessin.setAttribute('aria-hidden', 'true');
    damier.prepend(dessin);
    const hasard = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7 + GRAINE * 74.7) * 43758.5453; return n - Math.floor(n); };
    // Chance de garder une case claire ou foncée, du rang juste sous le bord jusqu'à trois rangs au-dehors.
    const chances = [[.8, 1], [.4, .85], [.15, .6], [.04, .25], [0, .08]];
    // Par blocs de trois cases, le bord rentre ou sort d'un rang : le contour ondule.
    const vague = (i, j) => Math.floor(hasard(Math.floor(i / 3) + 50, Math.floor(j / 3) + 50) * 3) - 1;

    const dessiner = () => {
      const l = damier.offsetWidth, h = damier.offsetHeight;
      if (!l) return;
      const colonnes = Math.round(l / Math.min(80, Math.max(40, l / 16))), c = l / colonnes;
      const d = damier.getBoundingClientRect(), e = damier.closest('.etape').getBoundingClientRect();
      // Espace libre à gauche, puis au-dessus
      const marge = (racine.clientWidth - e.width) / 2 + d.left - e.left, place = Math.max(0, d.top - e.top);
      // Avec de la place, la grille dépasse un peu en haut et en bas ; sinon, elle épouse la hauteur, à quelques pixels près par case.
      const large = place > c / 2, rangees = Math[large ? 'ceil' : 'round'](h / c), v = large ? c : h / rangees, y0 = (h - rangees * v) / 2;
      const zones = pleins.map(p => p.getBoundingClientRect()).filter(z => z.width)
        .map(z => ({ g: z.left - d.left - 8, d: z.right - d.left + 8, h: z.top - d.top - 8, b: z.bottom - d.top + 8 }));
      const traces = ['', ''];
      for (let j = -3; j < rangees + 3; j++) for (let i = -3; i < colonnes + 3; i++) {
        const x = i * c, y = y0 + j * v, rang = vague(i, j) + 1 - Math.min(i, j, colonnes - 1 - i, rangees - 1 - j);
        const dehors = Math.max(-j, j - rangees + 1);
        if (dehors > 0 && dehors * v - y0 > place) continue; // pas la place au-dessus ni au-dessous
        const foncee = (i + j) & 1;
        const occupee = zones.some(z => x < z.d && x + c > z.g && y < z.b && y + v > z.h);
        if (rang < 0 || occupee || hasard(i, j) < (chances[rang]?.[foncee] ?? 0)) traces[foncee] += `M${x + marge} ${y + place}h${c}v${v}h${-c}z`;
      }
      // Le dessin va d'un bord à l'autre de l'écran, sans dépasser : il n'ajoute aucun défilement.
      Object.assign(dessin.style, { left: `${-marge}px`, top: `${-place}px`, width: `${racine.clientWidth}px`, height: `${h + 2 * place}px` });
      dessin.innerHTML = traces.map(t => `<path d="${t}"/>`).join('');
    };
    const veille = new ResizeObserver(dessiner);
    [damier, ...pleins].forEach(e => veille.observe(e));
  }

  // Fond animé : quinze pièces, sans le pion, réparties sur l'écran. Le mouvement est dans style.css.
  const flottantes = pieces.filter(p => p !== '#p-pion');
  document.querySelector('.fond').innerHTML = Array.from({ length: 15 }, (_, k) =>
    `<svg viewBox="0 0 100 100" style="left:${k * 7 % 100 - 3}%;top:${k * 39 % 100 - 6}%;--taille:${6 + k % 4 * 2}rem;--duree:${9 + k * 7 % 10 * 1.5}s;animation-delay:${-k * 2.5}s"><use href="${flottantes[k % flottantes.length]}"/></svg>`).join('');
}
