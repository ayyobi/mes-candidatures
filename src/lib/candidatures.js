// Règles sur les candidatures et leurs documents. Aucun affichage ici.
import { MODELE_CV, MODELE_OFFRE, MODELE_SPONTANEE } from '../data/modeles.js';
import { CHAMPS, RECHERCHE, STATUTS, STATUTS_FINIS, TYPES } from '../data/reglages.js';
import { dateLocale } from './dates.js';

const copie = (o) => JSON.parse(JSON.stringify(o));
const texte = (v) => (typeof v === 'string' ? v : '');
const objet = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

export const estSpontanee = (c) => c.type === 'Spontanée';
export const estFinie = (c) => STATUTS_FINIS.includes(c.statut);
export const aRelancer = (c, jour = dateLocale()) =>
  !estFinie(c) && (c.statut === 'À relancer' || Boolean(c.relance && c.relance <= jour));

export const modeleOrigine = () => copie({ cv: MODELE_CV, ...MODELE_OFFRE, spont: MODELE_SPONTANEE });

/** Documents de départ d'une candidature. La recherche déjà faite est gardée. */
export function documentsDeDepart(c, modele) {
  const textes = estSpontanee(c) ? modele.spont : { lettre: modele.lettre, mail: modele.mail };
  return copie({ cv: modele.cv, ...textes, recherche: c.docs?.recherche || {} });
}

/** Remplace {entreprise}, {raison}... par les vraies informations. */
export function remplir(modele, fiche, docs) {
  if (!fiche) return modele;
  const recherche = docs.recherche || {};
  const valeurs = {
    raison: recherche.raison || '[À remplir dans Recherche : pourquoi cette entreprise ?]',
    preuve: recherche.preuve || '[À remplir dans Recherche : quel projet correspond ?]',
    entreprise: fiche.entreprise,
    poste: fiche.poste,
    ville: fiche.lieu || '',
    telephone: docs.cv.avecTel ? docs.cv.tel : '',
  };
  return modele.replace(/\{(\w+)\}/g, (mot, nom) => (nom in valeurs ? valeurs[nom] : mot)).trim();
}

// --- Vérification des données lues (navigateur ou fichier de sauvegarde)

function completer(recu, base) {
  const r = objet(recu);
  return Object.fromEntries(Object.entries(base).map(([cle, defaut]) => {
    if (Array.isArray(defaut)) {
      if (!Array.isArray(r[cle])) return [cle, copie(defaut)];
      return [cle, r[cle].map(objet).map((x) => ({ titre: texte(x.titre), info: texte(x.info), texte: texte(x.texte), outils: texte(x.outils), on: Boolean(x.on) }))];
    }
    if (typeof defaut === 'object') return [cle, completer(r[cle], defaut)];
    return [cle, typeof r[cle] === typeof defaut ? r[cle] : defaut];
  }));
}

function verifierDocs(d, type) {
  const base = modeleOrigine();
  const textes = type === 'Spontanée' ? base.spont : { lettre: base.lettre, mail: base.mail };
  const docs = completer(d, { cv: base.cv, ...textes });
  docs.recherche = Object.fromEntries(RECHERCHE.map(({ nom }) => [nom, texte(objet(d.recherche)[nom])]));
  return docs;
}

function verifierCandidature(brute, rang) {
  const b = objet(brute);
  if (!texte(b.entreprise)) throw new Error('Candidature sans entreprise');
  const c = { id: String(b.id || 'c' + rang) };
  for (const { nom } of CHAMPS) c[nom] = texte(b[nom]);
  if (!TYPES.includes(c.type)) c.type = ['p1', 'p2'].includes(c.id) ? 'Spontanée' : 'Personnalisée';
  if (!STATUTS.includes(c.statut)) c.statut = STATUTS[0];
  c.offre = texte(b.offre);
  if (b.docs) c.docs = verifierDocs(b.docs, c.type);
  c.historique = (Array.isArray(b.historique) ? b.historique : []).filter((e) => e && !Number.isNaN(Date.parse(e.date))).map((e, i) => ({
    ...e, id: String(e.id || 'h' + i), texte: texte(e.texte), annonce: texte(e.annonce),
    ...(e.docs ? { docs: verifierDocs(e.docs, c.type), fiche: { entreprise: c.entreprise, poste: c.poste, lieu: c.lieu, ...objet(e.fiche) } } : {}),
  }));
  return c;
}

/** Accepte aussi les sauvegardes de l'ancienne version en un seul fichier. */
export function verifierDonnees(lu) {
  const liste = Array.isArray(lu) ? lu : objet(lu).candidatures;
  if (!Array.isArray(liste)) throw new Error('Sauvegarde non reconnue');
  const candidatures = liste.map(verifierCandidature);
  if (new Set(candidatures.map((c) => c.id)).size !== candidatures.length) throw new Error('Identifiants en double');
  const photo = texte(objet(lu).photo);
  return { version: 2, candidatures, modele: completer(objet(lu).modele, modeleOrigine()), photo: /^data:image\/(jpeg|png|webp);base64,/.test(photo) ? photo : '' };
}
