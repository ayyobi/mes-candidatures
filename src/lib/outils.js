// Petites fonctions utilisées partout.

export const $ = (id) => document.getElementById(id);
export const copie = (objet) => JSON.parse(JSON.stringify(objet));
export const identifiant = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Crée un élément HTML. textContent empêche d'exécuter du code saisi dans un champ. */
export function el(balise, texte = '', classe = '') {
  const e = document.createElement(balise);
  if (texte) e.textContent = texte;
  if (classe) e.className = classe;
  return e;
}

export function bouton(texte, action, nomComplet) {
  const b = el('button', texte);
  b.type = 'button';
  if (nomComplet) b.setAttribute('aria-label', nomComplet);
  b.onclick = action;
  return b;
}

export function lienBouton(texte, url, nomComplet, classe = '') {
  const a = el('a', texte, 'bouton ' + classe);
  a.href = url;
  if (nomComplet) a.setAttribute('aria-label', nomComplet);
  return a;
}

export function option(texte, valeur = texte) {
  const o = el('option', texte);
  o.value = valeur;
  return o;
}

export function telecharger(nom, contenu, type) {
  const a = el('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const urlDocuments = (id, version = '') =>
  '/documents/?id=' + encodeURIComponent(id) + (version ? '&version=' + encodeURIComponent(version) : '');
export const urlHistorique = (id) => '/historique/?id=' + encodeURIComponent(id);
