// Page CV et lettre : éditeur, aperçu, PDF, envoi.
import { DELAI_RELANCE, TYPES } from '../data/reglages.js';
import { documentsDeDepart, estSpontanee, modeleOrigine, remplir } from '../lib/candidatures.js';
import { ajouterJours, dateLocale, enFrancais, jourEtHeure } from '../lib/dates.js';
import { noter } from '../lib/historique.js';
import { comparer } from '../lib/mots-cles.js';
import { $, copie, el, option, urlDocuments, urlHistorique } from '../lib/outils.js';
import { reduirePhoto } from '../lib/photo.js';
import { blocMail, pageCV, pageLettre, pageRecherche } from '../lib/rendu.js';
import { donnees, enregistrer, surveiller, trouver } from '../lib/stockage.js';
import { dessinerFormulaires } from './formulaires.js';

const HAUTEUR_PAGE = 1122, LARGEUR_PAGE = 794, MARGE_BASSE = 22;
const SPONTANEE = 'modele-spontanee';
const NOMS = { recherche: 'Recherche', cv: 'CV', lettre: 'Lettre', mail: 'Mail' };

const adresse = new URLSearchParams(location.search);
const candidature = trouver(adresse.get('id')); // absente quand on modifie un modèle
const modeleSpontanee = !candidature && adresse.get('id') === SPONTANEE;
const version = candidature?.historique.find((h) => h.id === adresse.get('version') && h.docs); // ancienne version, en lecture seule
const memoire = { lire: () => { try { return sessionStorage.getItem('onglet'); } catch { return null; } }, garder: (o) => { try { sessionStorage.setItem('onglet', o); } catch { /* sans gravité */ } } };
let onglet = NOMS[memoire.lire()] ? memoire.lire() : candidature ? 'recherche' : 'cv';
if (!candidature && onglet === 'recherche') onglet = 'cv';

if (candidature && !version) {
  candidature.docs ||= documentsDeDepart(candidature, donnees.modele);
  if (!candidature.historique.some((h) => h.docs)) { noter(candidature, 'creation', 'Documents créés', { docs: true }); enregistrer(); }
}

function documents() {
  if (version) return version.docs;
  if (candidature) return candidature.docs;
  return { cv: donnees.modele.cv, ...(modeleSpontanee ? donnees.modele.spont : { lettre: donnees.modele.lettre, mail: donnees.modele.mail }) };
}
const fiche = version ? version.fiche : candidature;
const texte = (t) => remplir(t, fiche, documents());

// --- Aperçu
function mettreALEchelle() {
  const page = $('cadre').querySelector('.page');
  if (!page) { $('cadre').style.height = ''; return; }
  const k = Math.min(1, $('cadre').clientWidth / LARGEUR_PAGE);
  page.style.transform = `scale(${k})`;
  $('cadre').style.height = HAUTEUR_PAGE * k + 'px';
}

/** Affiche le document et renvoie la liste des problèmes. */
function afficherApercu() {
  const d = documents(), problemes = [];
  const contenu = {
    recherche: () => pageRecherche(d.recherche || {}, fiche, estSpontanee(candidature)),
    cv: () => pageCV(d.cv, donnees.photo),
    lettre: () => pageLettre(d, texte, version ? version.date : new Date()),
    mail: () => blocMail(d, texte),
  }[onglet]();
  $('cadre').replaceChildren(contenu);
  mettreALEchelle();
  const corps = contenu.querySelector('.corps');
  if (corps && corps.offsetTop + corps.offsetHeight > HAUTEUR_PAGE - MARGE_BASSE) problemes.push('Le texte dépasse une page. Enlève un élément ou raccourcis une phrase.');
  if (candidature && /\[[^\]]+\]/.test(contenu.textContent)) problemes.push('Il reste un texte entre crochets à remplacer.');
  if (candidature && /\{\w+\}/.test(contenu.textContent)) problemes.push('Il reste un mot entre accolades.');
  if (onglet === 'cv' && d.cv.avecPhoto && !donnees.photo) problemes.push('Ajoute ta photo dans « En-tête », ou décoche « Afficher ma photo ».');
  if (onglet === 'cv' && d.cv.avecTel && !d.cv.tel) problemes.push('Ajoute ton téléphone dans « Coordonnées », ou décoche « Afficher mon téléphone ».');
  $('alertes').replaceChildren(...problemes.map((p) => el('p', p, 'alerte')));
  return problemes;
}

function choisirOnglet(nouveau) {
  onglet = nouveau;
  memoire.garder(onglet);
  for (const b of document.querySelectorAll('[data-onglet]')) b.setAttribute('aria-pressed', b.dataset.onglet === onglet);
  for (const nom of Object.keys(NOMS)) $('form-' + nom).hidden = nom !== onglet;
  $('exporter').textContent = onglet === 'mail' ? 'Copier le mail' : 'Télécharger en PDF';
  $('conseil').hidden = onglet === 'mail';
  afficherApercu();
}

// --- Enregistrement automatique
function change() {
  if (version) return;
  if (candidature) noter(candidature, 'modif', 'Documents modifiés', { docs: true });
  enregistrer();
  afficherApercu();
  afficherMots();
}
function trace(action) {
  if (!candidature || version) return;
  noter(candidature, 'export', action, { docs: true });
  enregistrer();
}

async function changerPhoto(fichier) {
  try { donnees.photo = await reduirePhoto(fichier); } catch {
    $('alertes').replaceChildren(el('p', 'Cette image ne peut pas être lue. Essaie un fichier JPG ou PNG.', 'alerte'));
    return;
  }
  enregistrer();
  dessiner();
}
function dessiner() {
  dessinerFormulaires(documents(), change, { existe: Boolean(donnees.photo), changer: changerPhoto });
  afficherApercu();
  afficherMots();
}

// --- Mots-clés
function afficherMots() {
  const annonce = $('annonce').value;
  if (!annonce.trim()) { $('mots').replaceChildren(); return; }
  const { presents, absents } = comparer(annonce, documents().cv);
  $('mots').replaceChildren(
    el('p', 'Déjà dans ton CV : ' + (presents.join(', ') || 'aucun mot repéré')),
    el('p', 'Absents de ton CV : ' + (absents.join(', ') || 'aucun mot repéré')),
    el('p', 'Ajoute un mot seulement si tu sais vraiment le faire. Sinon, dis dans la lettre que tu veux l’apprendre.', 'aide'),
  );
}
$('annonce').oninput = () => {
  candidature.offre = $('annonce').value;
  noter(candidature, 'annonce', candidature.offre ? 'Texte de l’annonce enregistré' : 'Texte de l’annonce effacé', { annonce: candidature.offre });
  enregistrer();
  afficherMots();
};

// --- Boutons
$('cible').onchange = (e) => { location.href = e.target.value ? urlDocuments(e.target.value) : '/documents/'; };
for (const b of document.querySelectorAll('[data-onglet]')) b.onclick = () => choisirOnglet(b.dataset.onglet);

$('reset').onclick = () => {
  if (!confirm(candidature ? 'Remplacer le CV, la lettre et le mail par le modèle ? Ta recherche est gardée.' : 'Remettre les textes d’origine du CV, de la lettre et du mail ?')) return;
  if (candidature) {
    candidature.docs = documentsDeDepart(candidature, donnees.modele);
    noter(candidature, 'reset', 'Retour au modèle de base', { docs: true });
  } else {
    const origine = modeleOrigine(), { tel } = donnees.modele.cv;
    donnees.modele.cv = { ...origine.cv, tel };
    if (modeleSpontanee) donnees.modele.spont = origine.spont;
    else Object.assign(donnees.modele, { lettre: origine.lettre, mail: origine.mail });
  }
  enregistrer();
  dessiner();
};

$('envoyee').onclick = () => {
  const manques = afficherApercu();
  if (!confirm([...manques, `As-tu bien envoyé ta candidature à ${candidature.entreprise} ?`].join('\n\n'))) return;
  candidature.envoi = dateLocale();
  candidature.relance = ajouterJours(candidature.envoi, DELAI_RELANCE);
  candidature.statut = 'Candidature envoyée';
  noter(candidature, 'envoi', 'Candidature envoyée. Relance prévue le ' + enFrancais(candidature.relance), { docs: true });
  if (enregistrer()) location.href = urlHistorique(candidature.id);
};

$('remettre').onclick = () => {
  if (!confirm('Remplacer la version actuelle par celle-ci ? La version actuelle reste dans l’historique.')) return;
  noter(candidature, 'avant', 'Version gardée avant remplacement', { docs: true });
  candidature.docs = copie(version.docs);
  noter(candidature, 'retour', `Version du ${jourEtHeure(version.date)} remise`, { docs: true });
  if (enregistrer()) location.href = urlDocuments(candidature.id);
};

$('exporter').onclick = async () => {
  const problemes = afficherApercu();
  if (problemes.length && !confirm(problemes.join('\n') + '\n\nContinuer quand même ?')) return;
  if (onglet === 'mail') {
    const { mail } = documents();
    try {
      await navigator.clipboard.writeText(`Objet : ${texte(mail.objet)}\n\n${texte(mail.corps)}`);
      $('exporter').textContent = 'Mail copié';
      trace('Mail copié');
      setTimeout(() => { if (onglet === 'mail') $('exporter').textContent = 'Copier le mail'; }, 2000);
    } catch {
      $('alertes').replaceChildren(el('p', 'Copie impossible : sélectionne le texte du mail à la main.', 'alerte'));
    }
    return;
  }
  trace('PDF préparé : ' + NOMS[onglet]);
  await document.fonts.ready;
  const titre = document.title; // le titre de la page devient le nom du PDF
  document.title = ['Nargis-AYYOBI', NOMS[onglet], fiche?.entreprise.replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '')].filter(Boolean).join('-');
  addEventListener('afterprint', () => { document.title = titre; }, { once: true });
  print();
};

// --- Préparation de la page
function preparer() {
  const groupe = (titre, options) => { const g = el('optgroup'); g.label = titre; g.append(...options); return g; };
  const candidatures = TYPES.map((t) => [t, donnees.candidatures.filter((c) => c.type === t)]).filter(([, l]) => l.length)
    .map(([t, l]) => groupe(t + 's', l.map((c) => option(`${c.entreprise}, ${c.poste}`, c.id))));
  $('cible').replaceChildren(groupe('Modèles', [option('Modèle : réponse à une offre', ''), option('Modèle : candidature spontanée', SPONTANEE)]), ...candidatures);
  $('cible').value = candidature ? candidature.id : modeleSpontanee ? SPONTANEE : '';

  const modifiable = candidature && !version;
  $('voir-historique').hidden = $('envoyee').hidden = !modifiable;
  $('comparaison').hidden = !candidature;
  document.querySelector('[data-onglet=recherche]').hidden = !candidature;
  $('reset').hidden = $('editeur').hidden = Boolean(version);
  $('ancienne').hidden = !version;
  $('reset').textContent = candidature ? 'Repartir du modèle' : 'Remettre le modèle d’origine';
  document.querySelector('.duo').classList.toggle('seul', Boolean(version));

  if (version) $('quelle-version').textContent = `Ancienne version du ${jourEtHeure(version.date)}. Elle n’est pas modifiable.`;
  else if (!candidature) $('explication').textContent = 'Ce modèle sert de départ aux nouvelles candidatures. Le CV est commun aux deux modèles.';
  else $('explication').textContent = (estSpontanee(candidature) ? 'Candidature spontanée. ' : 'Réponse à une offre. ') + 'Commence par Recherche, puis adapte le CV, la lettre et le mail.';

  if (candidature) {
    $('voir-historique').href = urlHistorique(candidature.id);
    $('actuelle').href = urlDocuments(candidature.id);
    $('annonce').value = candidature.offre;
    if (estSpontanee(candidature)) $('texte-annonce').textContent = 'Colle un texte du site de l’entreprise ou une ancienne offre';
  }
}

surveiller();
preparer();
dessiner();
choisirOnglet(onglet);
addEventListener('resize', mettreALEchelle);
document.fonts.ready.then(afficherApercu);
