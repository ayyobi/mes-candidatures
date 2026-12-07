// Page Suivi : liste, filtres, ajout, sauvegarde.
import { CHAMPS, DELAI_RELANCE, TYPES } from '../data/reglages.js';
import { aRelancer, estFinie, verifierDonnees } from '../lib/candidatures.js';
import { ajouterJours, dateLocale, enFrancais } from '../lib/dates.js';
import { versCSV } from '../lib/export.js';
import { noterFiche } from '../lib/historique.js';
import { $, bouton, el, identifiant, lienBouton, telecharger, urlDocuments, urlHistorique } from '../lib/outils.js';
import { donnees, enregistrer, remplacer, surveiller, trouver } from '../lib/stockage.js';

const AIDES = {
  '': 'Personnalisée : tu réponds à une offre. Spontanée : tu écris à une entreprise sans offre publiée.',
  Personnalisée: 'Tu réponds à une offre publiée. Colle l’annonce pour comparer les mots-clés.',
  Spontanée: 'Il n’y a pas d’offre publiée. Pars de l’entreprise et de ce que tu peux lui apporter.',
};
const champs = $('formulaire').elements;
let partie = '';
let enCours = null; // identifiant de la candidature modifiée

// --- Affichage
function afficherStats() {
  const c = donnees.candidatures;
  const stats = [
    ['Candidatures', c.length],
    ['Envoyées', c.filter((x) => x.envoi).length],
    ['À relancer', c.filter((x) => aRelancer(x)).length],
    ['Entretiens', c.filter((x) => x.statut === 'Entretien').length],
  ];
  $('stats').replaceChildren(...stats.map(([texte, nombre]) => {
    const d = el('div');
    d.append(el('dt', texte), el('dd', String(nombre)));
    return d;
  }));
}

function afficherParties() {
  for (const b of document.querySelectorAll('[data-type]')) {
    const type = b.dataset.type;
    const nombre = donnees.candidatures.filter((c) => !type || c.type === type).length;
    b.textContent = `${type ? type + 's' : 'Toutes'} (${nombre})`;
    b.setAttribute('aria-pressed', type === partie);
  }
  $('aide-type').textContent = AIDES[partie];
}

function carte(c) {
  const li = el('li'), infos = el('div'), actions = el('div', '', 'actions');
  infos.append(el('h2', c.entreprise), el('p', [c.type, c.poste, c.contrat, c.lieu].filter(Boolean).join(', ')), el('span', c.statut, 'statut'));
  if (c.envoi) infos.append(el('p', 'Envoyée le ' + enFrancais(c.envoi)));
  if (c.relance && !estFinie(c)) infos.append(el('p', 'Relance le ' + enFrancais(c.relance), aRelancer(c) ? 'retard' : ''));
  if (c.contact) infos.append(el('p', 'Contact : ' + c.contact));
  if (c.notes) infos.append(el('p', c.notes, 'lignes'));
  if (/^https?:\/\//i.test(c.lien)) {
    const a = el('a', 'Voir la page');
    Object.assign(a, { href: c.lien, target: '_blank', rel: 'noopener noreferrer' });
    a.setAttribute('aria-label', 'Voir la page de ' + c.entreprise);
    infos.append(a);
  }
  actions.append(
    lienBouton('CV et lettre', urlDocuments(c.id), 'CV et lettre pour ' + c.entreprise, 'plein'),
    lienBouton('Historique', urlHistorique(c.id), 'Historique de ' + c.entreprise),
    bouton('Modifier', () => ouvrir(c), 'Modifier ' + c.entreprise),
    bouton('Supprimer', () => supprimer(c), 'Supprimer ' + c.entreprise),
  );
  li.append(infos, actions);
  return li;
}

function afficher() {
  afficherStats();
  afficherParties();
  const texte = $('recherche').value.trim().toLowerCase(), statut = $('filtre-statut').value, contrat = $('filtre-contrat').value;
  const visibles = donnees.candidatures.filter((c) =>
    (!partie || c.type === partie) && (!statut || c.statut === statut) && (!contrat || c.contrat === contrat)
    && [c.entreprise, c.poste, c.lieu, c.contact, c.notes].join(' ').toLowerCase().includes(texte));
  $('liste').replaceChildren(...visibles.map(carte));
  $('message').textContent = visibles.length ? '' : donnees.candidatures.length
    ? 'Aucune candidature ne correspond à ces filtres.'
    : 'Clique sur « Ajouter » pour commencer, ou sur « Restaurer » si tu as un fichier de sauvegarde.';
}

// --- Ajouter, modifier, supprimer
function ouvrir(c) {
  enCours = c?.id || null;
  $('formulaire').reset();
  champs.type.value = partie || TYPES[0];
  if (c) for (const { nom } of CHAMPS) champs[nom].value = c[nom];
  $('titre-fenetre').textContent = c ? 'Modifier la candidature' : 'Nouvelle candidature';
  $('fenetre').showModal();
  if (!c) champs.entreprise.focus();
}

function supprimer(c) {
  if (!confirm(`Supprimer ${c.entreprise}, ses documents et son historique ?\nPour les garder, choisis plutôt le statut « Offre clôturée ».`)) return;
  donnees.candidatures = donnees.candidatures.filter((x) => x.id !== c.id);
  enregistrer();
  afficher();
}

$('formulaire').onsubmit = (e) => {
  e.preventDefault();
  const saisie = Object.fromEntries([...new FormData(e.target)].map(([cle, v]) => [cle, v.trim()]));
  if (!saisie.entreprise || !saisie.poste) return champs[saisie.entreprise ? 'poste' : 'entreprise'].focus();
  const avant = trouver(enCours);
  const apres = { ...(avant || { id: identifiant(), offre: '', historique: [] }), ...saisie };
  noterFiche(avant, apres);
  donnees.candidatures = avant ? donnees.candidatures.map((c) => (c.id === apres.id ? apres : c)) : [apres, ...donnees.candidatures];
  $('fenetre').close();
  enregistrer();
  afficher();
};
champs.envoi.onchange = () => {
  if (champs.envoi.value && !champs.relance.value) champs.relance.value = ajouterJours(champs.envoi.value, DELAI_RELANCE);
};
$('ajouter').onclick = () => ouvrir(null);
$('annuler').onclick = () => $('fenetre').close();

// --- Filtres
for (const id of ['recherche', 'filtre-statut', 'filtre-contrat']) $(id).oninput = afficher;
for (const b of document.querySelectorAll('[data-type]')) b.onclick = () => { partie = b.dataset.type; afficher(); };

// --- Sauvegarder, restaurer, exporter
$('sauvegarder').onclick = () => telecharger(`candidatures-${dateLocale()}.json`, JSON.stringify(donnees, null, 1), 'application/json');
$('csv').onclick = () => telecharger(`candidatures-${dateLocale()}.csv`, versCSV(donnees.candidatures), 'text/csv;charset=utf-8');
$('restaurer').onclick = () => $('fichier').click();
$('fichier').onchange = async (e) => {
  const fichier = e.target.files[0];
  if (!fichier) return;
  let nouvelles;
  try { nouvelles = verifierDonnees(JSON.parse(await fichier.text())); } catch { /* message plus bas */ }
  e.target.value = '';
  if (!nouvelles) { $('message').textContent = 'Ce fichier n’est pas une sauvegarde valide. Rien n’a été changé.'; return; }
  if (donnees.candidatures.length && !confirm(`Remplacer tes ${donnees.candidatures.length} candidatures actuelles par les ${nouvelles.candidatures.length} du fichier ?`)) return;
  nouvelles.photo ||= donnees.photo;
  const reussi = remplacer(nouvelles);
  afficher();
  if (reussi) $('message').textContent = `${nouvelles.candidatures.length} candidatures restaurées.`;
};

surveiller();
afficher();
