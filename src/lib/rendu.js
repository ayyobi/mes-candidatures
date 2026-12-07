// Dessine les pages A4 : CV, lettre et fiche de recherche. Le PDF imprime ces mêmes pages.
import { RECHERCHE } from '../data/reglages.js';
import { jourComplet } from './dates.js';
import { el } from './outils.js';

const PANDA = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#f7f4ee" stroke="#111" stroke-width="2"/><ellipse cx="20" cy="27" rx="6" ry="8" transform="rotate(20 20 27)"/><ellipse cx="40" cy="27" rx="6" ry="8" transform="rotate(-20 40 27)"/><circle cx="21" cy="27" r="2.2" fill="#f7f4ee"/><circle cx="39" cy="27" r="2.2" fill="#f7f4ee"/><ellipse cx="30" cy="41" rx="3.5" ry="2.5"/></svg>';

function nom() {
  const titre = el('h1');
  for (const [debut, fin] of [['Narg', 's'], ['Ayyob', '']]) {
    const mot = el('b', debut);
    mot.append(el('span', 'i', 'i'), fin); // le point du « i » est dessiné en CSS
    titre.append(mot, ' ');
  }
  return titre;
}

function lien(texte) {
  if (!/^[\w.-]+\.[a-z]{2,}(\/\S*)?$/i.test(texte)) return document.createTextNode(texte);
  const a = el('a', texte);
  a.href = 'https://' + texte;
  return a;
}

function contacts(cv) {
  const bande = el('div', '', 'contacts');
  const ajouter = (contenu) => { const s = el('span'); s.append(contenu); bande.append(s); };
  if (cv.avecTel && cv.tel) ajouter(cv.tel);
  if (cv.email) { const a = el('a', cv.email); a.href = 'mailto:' + cv.email; ajouter(a); }
  for (const t of [cv.site, cv.linkedin, cv.github, cv.villes]) if (t) ajouter(lien(t));
  return bande;
}

function entete(...lignes) {
  const haut = el('div', '', 'entete'), gauche = el('div');
  gauche.append(nom(), ...lignes);
  haut.append(gauche);
  return haut;
}

function element(x) {
  const bloc = el('div', '', 'element'), ligne = el('div', '', 'ligne-titre'), info = el('span', '', 'info');
  if (x.info) info.append(lien(x.info));
  ligne.append(el('h3', x.titre), info);
  bloc.append(ligne);
  if (x.texte) bloc.append(el('p', x.texte));
  if (x.outils) bloc.append(el('p', x.outils, 'technos'));
  return bloc;
}

export function pageCV(cv, photo) {
  const page = el('div', '', 'page'), corps = el('div', '', 'corps'), lignes = [el('p', cv.metier, 'metier')];
  if (cv.recherche) lignes.push(el('p', cv.recherche, 'pastille'));
  if (cv.ou) lignes.push(el('p', cv.ou, 'second'));
  const haut = entete(...lignes);
  if (cv.avecPhoto && photo) {
    const image = el('img');
    image.alt = 'Portrait de Nargis Ayyobi';
    image.src = photo;
    haut.append(image);
  }
  if (cv.profil) corps.append(el('h2', 'Profil'), el('p', cv.profil));
  for (const [titre, liste, classe] of [['Projets', cv.projets], ['Expérience professionnelle', cv.experiences], ['Formation', cv.formations, 'frise']]) {
    const visibles = liste.filter((x) => x.on);
    if (!visibles.length) continue;
    const groupe = el('div', '', classe);
    groupe.append(...visibles.map(element));
    corps.append(el('h2', titre), groupe);
  }
  corps.append(el('h2', 'Compétences'));
  for (const [titre, texte] of [['J’utilise le plus : ', cv.plus], ['Utilisés en projet : ', cv.projet], ['Langues : ', cv.langues]]) {
    if (!texte) continue;
    const p = el('p', '', 'competence');
    p.append(el('b', titre), texte);
    corps.append(p);
  }
  page.append(haut, contacts(cv), corps);
  page.insertAdjacentHTML('beforeend', PANDA);
  return page;
}

export function pageLettre(docs, texte, date) {
  const page = el('div', '', 'page lettre'), corps = el('div', '', 'corps');
  corps.append(
    el('p', texte(docs.lettre.dest), 'destinataire'),
    el('p', `${docs.lettre.lieu}, le ${jourComplet(date)}`),
    el('p', 'Objet : ' + texte(docs.lettre.objet), 'objet'),
    ...texte(docs.lettre.corps).split(/\n\s*\n/).map((t) => el('p', t)),
  );
  page.append(entete(el('p', docs.cv.metier, 'metier')), contacts(docs.cv), corps);
  return page;
}

export function pageRecherche(recherche, fiche, spontanee) {
  const page = el('div', '', 'page lettre'), corps = el('div', '', 'corps');
  corps.append(el('h2', fiche.entreprise), el('p', [fiche.poste, fiche.lieu, spontanee ? 'candidature spontanée' : 'réponse à une offre'].filter(Boolean).join(', ')));
  const remplies = RECHERCHE.filter((q) => recherche[q.nom]);
  for (const q of remplies) corps.append(el('h3', q.texte), el('p', recherche[q.nom]));
  if (!remplies.length) corps.append(el('p', 'Réponds aux questions pour voir ta fiche ici.'));
  page.append(entete(el('p', 'Recherche sur l’entreprise', 'metier')), corps);
  return page;
}

export function blocMail(docs, texte) {
  const mail = el('div', '', 'mail');
  mail.append(el('strong', 'Objet : ' + texte(docs.mail.objet)), '\n\n' + texte(docs.mail.corps));
  return mail;
}
