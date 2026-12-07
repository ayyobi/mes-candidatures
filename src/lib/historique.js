// Chaque action est datée, avec une copie des documents.
import { CHAMPS } from '../data/reglages.js';
import { enFrancais } from './dates.js';

const DIX_MINUTES = 10 * 60 * 1000;
const copie = (o) => JSON.parse(JSON.stringify(o));

/** @param plus { docs: true } pour copier les documents, { annonce: '...' } pour garder l'annonce */
export function noter(c, type, texte, plus = {}, maintenant = new Date()) {
  c.historique ||= [];
  const dernier = c.historique.at(-1);
  const ligne = { id: maintenant.getTime().toString(36) + Math.random().toString(36).slice(2, 7), date: maintenant.toISOString(), type, texte };
  if (plus.docs && c.docs) {
    ligne.docs = copie(c.docs);
    ligne.fiche = { entreprise: c.entreprise, poste: c.poste, lieu: c.lieu };
  }
  if (plus.annonce) ligne.annonce = plus.annonce;

  // Pendant la saisie, on met à jour la même ligne au lieu d'en créer une par lettre tapée
  const saisie = ['modif', 'annonce'].includes(type) && dernier?.type === type;
  if (saisie && maintenant - new Date(dernier.debut || dernier.date) < DIX_MINUTES) {
    c.historique[c.historique.length - 1] = { ...ligne, id: dernier.id, debut: dernier.debut || dernier.date };
  } else {
    c.historique.push(ligne);
  }
}

/** Note l'ajout d'une candidature, ou la liste de ce qui a changé. */
export function noterFiche(avant, apres) {
  if (!avant) return noter(apres, 'creation', `Candidature ${apres.type.toLowerCase()} ajoutée, statut : ${apres.statut}`);
  const lisible = (champ, v) => (champ.genre === 'date' ? enFrancais(v) : v) || 'vide';
  const changements = CHAMPS.filter((ch) => (avant[ch.nom] || '') !== (apres[ch.nom] || ''))
    .map((ch) => `${ch.texte} : ${lisible(ch, avant[ch.nom])} → ${lisible(ch, apres[ch.nom])}`);
  if (changements.length) noter(apres, 'fiche', changements.join('\n'));
}
