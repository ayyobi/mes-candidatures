// Compare une annonce et le CV. Rien n'est ajouté automatiquement au CV.
import { MOTS_CLES } from '../data/mots-cles.js';

export function contient(texte, mot) {
  const protege = mot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(^|[^\\p{L}\\d])' + protege + '(?:\\d|s)?(?![\\p{L}\\d])', 'iu').test(texte);
}

function texteDuCV(cv) {
  const elements = [...cv.projets, ...cv.experiences, ...cv.formations].filter((x) => x.on);
  return [cv.metier, cv.profil, cv.plus, cv.projet, cv.langues, ...elements.map((x) => [x.titre, x.texte, x.outils].join(' '))].join(' ');
}

export function comparer(annonce, cv) {
  const monCV = texteDuCV(cv);
  const trouves = MOTS_CLES.filter((m) => contient(annonce, m));
  return { presents: trouves.filter((m) => contient(monCV, m)), absents: trouves.filter((m) => !contient(monCV, m)) };
}
