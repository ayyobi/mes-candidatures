// Champs de l'éditeur. Chaque changement modifie l'objet, puis appelle « change ».
import { RECHERCHE } from '../data/reglages.js';
import { $, bouton, el } from '../lib/outils.js';

const AIDE = '{entreprise}, {poste} et {ville} viennent du suivi. {raison} et {preuve} viennent de l’onglet Recherche. {telephone} vient du CV.';

function champ(objet, cle, texte, change, { long, aide } = {}) {
  const label = el('label', texte), saisie = el(long ? 'textarea' : 'input');
  saisie.value = objet[cle] || '';
  saisie.oninput = () => { objet[cle] = saisie.value; change(); };
  if (aide) label.append(el('span', aide, 'aide'));
  label.append(saisie);
  return label;
}

function coche(objet, cle, texte, change) {
  const label = el('label', '', 'coche'), case_ = el('input');
  case_.type = 'checkbox';
  case_.checked = Boolean(objet[cle]);
  case_.onchange = () => { objet[cle] = case_.checked; change(); };
  label.append(case_, el('span', texte));
  return label;
}

function bloc(titre, ...enfants) {
  const section = el('section', '', 'bloc'), contenu = el('div', '', 'champs');
  contenu.append(...enfants);
  section.append(el('h2', titre), contenu);
  return section;
}

/** Liste d'éléments du CV : cocher, modifier, déplacer, supprimer, ajouter. */
function liste(titre, tableau, change, avecOutils) {
  const contenu = el('div');
  const dessiner = (focus) => {
    contenu.replaceChildren(...tableau.map((x, i) => {
      const item = el('div', '', 'item'), details = el('div', '', 'champs'), actions = el('div', '', 'outils');
      const nom = x.titre || 'Nouvel élément';
      const montrer = () => { item.classList.toggle('eteint', !x.on); details.hidden = !x.on; };
      const deplacer = (sens) => { [tableau[i], tableau[i + sens]] = [tableau[i + sens], tableau[i]]; change(); dessiner([i + sens, sens < 0 ? 0 : 1]); };
      const monter = bouton('Monter', () => deplacer(-1), 'Monter : ' + nom), descendre = bouton('Descendre', () => deplacer(1), 'Descendre : ' + nom);
      monter.disabled = i === 0;
      descendre.disabled = i === tableau.length - 1;
      actions.append(monter, descendre, bouton('Supprimer', () => {
        if (!confirm(`Supprimer « ${nom} » ?`)) return;
        tableau.splice(i, 1);
        change();
        dessiner();
      }, 'Supprimer : ' + nom));
      const titreCase = coche(x, 'on', nom, () => { montrer(); change(); });
      const changeTitre = () => { titreCase.lastChild.textContent = x.titre || 'Nouvel élément'; change(); };
      details.append(champ(x, 'titre', 'Titre', changeTitre), champ(x, 'info', 'Lien ou date', change), champ(x, 'texte', 'Description', change, { long: true }));
      if (avecOutils) details.append(champ(x, 'outils', 'Technologies', change));
      item.append(titreCase, details, actions);
      montrer();
      return item;
    }), bouton('Ajouter', () => {
      tableau.push({ titre: '', info: '', texte: '', outils: '', on: true });
      change();
      dessiner();
      contenu.querySelector('.item:last-of-type input:not([type=checkbox])').focus();
    }, 'Ajouter : ' + titre));
    if (focus) {
      const boutons = contenu.children[focus[0]].querySelectorAll('.outils button');
      (boutons[focus[1]].disabled ? boutons[1 - focus[1]] : boutons[focus[1]]).focus();
    }
  };
  dessiner();
  const section = el('section', '', 'bloc');
  section.append(el('h2', titre), contenu);
  return section;
}

function blocPhoto(photo) {
  const choisir = el('label', photo.existe ? 'Changer ma photo' : 'Ajouter ma photo'), fichier = el('input');
  fichier.type = 'file';
  fichier.accept = 'image/jpeg,image/png,image/webp';
  fichier.onchange = () => fichier.files[0] && photo.changer(fichier.files[0]);
  choisir.append(fichier);
  return choisir;
}

export function dessinerFormulaires(docs, change, photo) {
  const { cv, lettre, mail, recherche } = docs;
  const c = (cle, texte, options) => champ(cv, cle, texte, change, options);
  const long = { long: true };

  $('form-recherche').replaceChildren(...(recherche
    ? [bloc('Ma recherche sur l’entreprise', ...RECHERCHE.map((q) => champ(recherche, q.nom, q.texte, change, { long: true, aide: q.aide })))] : []));

  $('form-cv').replaceChildren(
    bloc('En-tête', c('metier', 'Métier'), c('recherche', 'Ma recherche'), c('ou', 'Deuxième choix'), coche(cv, 'avecPhoto', 'Afficher ma photo', change), blocPhoto(photo)),
    bloc('Profil', c('profil', 'Deux ou trois phrases adaptées à l’offre', long)),
    liste('Projets', cv.projets, change, true),
    bloc('Compétences', c('plus', 'J’utilise le plus', long), c('projet', 'Utilisés en projet', long), c('langues', 'Langues')),
    liste('Expériences', cv.experiences, change),
    liste('Formations', cv.formations, change),
    bloc('Coordonnées', coche(cv, 'avecTel', 'Afficher mon téléphone', change), c('tel', 'Téléphone'), c('email', 'E-mail'), c('site', 'Portfolio'), c('linkedin', 'LinkedIn'), c('github', 'GitHub'), c('villes', 'Villes')),
  );
  $('form-lettre').replaceChildren(el('p', AIDE, 'aide'), bloc('Lettre', champ(lettre, 'dest', 'Destinataire', change, long), champ(lettre, 'lieu', 'Lieu', change), champ(lettre, 'objet', 'Objet', change), champ(lettre, 'corps', 'Texte', change, long)));
  $('form-mail').replaceChildren(el('p', AIDE, 'aide'), bloc('Mail', champ(mail, 'objet', 'Objet', change), champ(mail, 'corps', 'Texte', change, long)));
}
