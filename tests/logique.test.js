// Lancer avec : npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { aRelancer, documentsDeDepart, modeleOrigine, remplir, verifierDonnees } from '../src/lib/candidatures.js';
import { ajouterJours } from '../src/lib/dates.js';
import { versCSV } from '../src/lib/export.js';
import { noter, noterFiche } from '../src/lib/historique.js';
import { comparer, contient } from '../src/lib/mots-cles.js';

const candidature = (plus = {}) => ({ id: '1', type: 'Personnalisée', entreprise: 'Agence', poste: 'Front-end', lieu: 'Belfort', statut: 'En attente', historique: [], ...plus });

test('la relance change bien de mois et d’année', () => {
  assert.equal(ajouterJours('2026-12-28', 10), '2027-01-07');
});

test('une candidature refusée n’est plus à relancer', () => {
  assert.equal(aRelancer(candidature({ relance: '2026-01-01' }), '2026-12-07'), true);
  assert.equal(aRelancer(candidature({ relance: '2026-01-01', statut: 'Refusée' }), '2026-12-07'), false);
});

test('la lettre utilise le suivi et la recherche', () => {
  const c = candidature(), docs = documentsDeDepart(c, modeleOrigine());
  assert.match(remplir(docs.lettre.corps, c, docs), /\[À remplir/);
  docs.recherche = { raison: 'Votre équipe me plaît.', preuve: 'J’ai créé ZOZZO.' };
  const lettre = remplir(docs.lettre.corps, c, docs);
  assert.match(lettre, /« Front-end » m’intéresse\. Votre équipe me plaît\./);
  assert.doesNotMatch(lettre, /[[{]/);
});

test('la lettre spontanée ne parle pas d’une offre', () => {
  const docs = documentsDeDepart(candidature({ type: 'Spontanée' }), modeleOrigine());
  assert.match(docs.lettre.objet, /spontanée/);
  assert.doesNotMatch(docs.lettre.corps, /Votre offre/);
});

test('les mots-clés ne confondent pas Java et JavaScript', () => {
  assert.equal(contient('JavaScript', 'Java'), false);
  const r = comparer('HTML5, CSS3, React', modeleOrigine().cv);
  assert.deepEqual(r, { presents: ['HTML', 'CSS'], absents: ['React'] });
});

test('l’historique regroupe la saisie pendant dix minutes', () => {
  const c = candidature({ docs: { a: 1 } }), debut = new Date('2026-12-07T10:00:00Z');
  for (const minutes of [0, 5, 9, 11]) noter(c, 'modif', 'x', { docs: true }, new Date(+debut + minutes * 60000));
  assert.equal(c.historique.length, 2);
});

test('l’historique note les changements', () => {
  const apres = candidature({ statut: 'Entretien' });
  noterFiche(candidature(), apres);
  assert.equal(apres.historique[0].texte, 'Statut : En attente → Entretien');
});

test('les anciennes sauvegardes sont acceptées, les mauvaises refusées', () => {
  const d = verifierDonnees([{ id: '9', entreprise: 'Ancienne', docs: { cv: { profil: 'Gardé' } } }]);
  assert.equal(d.candidatures[0].docs.cv.profil, 'Gardé');
  assert.ok(d.candidatures[0].docs.cv.projets.length);
  assert.throws(() => verifierDonnees({ autre: 1 }));
  assert.throws(() => verifierDonnees([{ poste: 'sans entreprise' }]));
});

test('le CSV protège les guillemets et les formules', () => {
  assert.match(versCSV([candidature({ entreprise: '=1+1', notes: 'dit "oui"' })]), /"'=1\+1".*"dit ""oui"""/);
});
