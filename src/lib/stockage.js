// Lecture et enregistrement des données dans le navigateur.
// Pour passer plus tard à PocketBase, c'est surtout ce fichier qu'il faudra changer.
import { verifierDonnees } from './candidatures.js';
import { $ } from './outils.js';

const CLE = 'mes-candidatures';
let illisible = false;

function lire() {
  try {
    const texte = localStorage.getItem(CLE);
    return verifierDonnees(texte ? JSON.parse(texte) : []);
  } catch {
    illisible = true; // on n'écrase pas des données qu'on n'a pas su lire
    return verifierDonnees([]);
  }
}

export const donnees = lire();
export const trouver = (id) => donnees.candidatures.find((c) => c.id === id);

export function enregistrer() {
  if (illisible) return alerter();
  try {
    localStorage.setItem(CLE, JSON.stringify(donnees));
    $('panne').hidden = true;
    return true;
  } catch {
    return alerter();
  }
}

export function remplacer(nouvelles) {
  illisible = false;
  Object.assign(donnees, nouvelles);
  return enregistrer();
}

function alerter() {
  $('panne').hidden = false;
  return false;
}

export function surveiller() {
  if (illisible) alerter();
  // Si un autre onglet enregistre, on recharge pour ne pas écraser ses changements
  addEventListener('storage', (e) => { if (e.key === CLE || e.key === null) location.reload(); });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
}
