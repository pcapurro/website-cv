// Traduction de la page, sans dépendance. Le français est écrit dans index.html, l'anglais dans i18n/en.js.
//   data-i18n="cle"                  traduit le texte de l'élément
//   data-i18n-attr="attribut:cle"    traduit un attribut (plusieurs couples séparés par « ; »)
// Une clé absente de en.js laisse le texte français.
{
  const racine = document.documentElement;
  const bouton = document.querySelector('.langue');

  // Chaque texte à traduire : sa clé, sa version française et la façon de l'écrire dans la page.
  const textes = [];
  for (const e of document.querySelectorAll('[data-i18n]')) {
    textes.push({ cle: e.dataset.i18n, fr: e.textContent, ecrire: t => { e.textContent = t; } });
  }
  for (const e of document.querySelectorAll('[data-i18n-attr]')) {
    for (const couple of e.dataset.i18nAttr.split(';')) {
      const [attribut, cle] = couple.split(':');
      textes.push({ cle, fr: e.getAttribute(attribut), ecrire: t => e.setAttribute(attribut, t) });
    }
  }

  const traduire = langue => {
    const anglais = langue === 'en';
    for (const { cle, fr, ecrire } of textes) ecrire(anglais ? window.I18N_EN?.[cle] ?? fr : fr);
    racine.lang = langue;
    // Le bouton affiche la langue en cours ; son infobulle propose l'autre, dans cette autre langue.
    bouton.textContent = anglais ? 'EN' : 'FR';
    bouton.lang = anglais ? 'fr' : 'en';
    bouton.title = anglais ? 'Passer en français' : 'Switch to English';
    bouton.setAttribute('aria-label', `${bouton.textContent}, ${bouton.title}`);
    document.dispatchEvent(new Event('langue')); // site.js recale le repère du menu
  };

  bouton.addEventListener('click', () => {
    const langue = racine.lang === 'en' ? 'fr' : 'en';
    traduire(langue);
    try { localStorage.setItem('langue', langue); } catch {}
    // L'adresse suit, pour partager la page dans la bonne langue.
    try {
      const adresse = new URL(location.href);
      if (langue === 'en') adresse.searchParams.set('lang', 'en'); else adresse.searchParams.delete('lang');
      history.replaceState(history.state, '', adresse);
    } catch {}
  });

  if (racine.lang === 'en') traduire('en'); // langue choisie dans l'en-tête de index.html
  racine.classList.remove('attente');
}
