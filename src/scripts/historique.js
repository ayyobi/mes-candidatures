// Page Historique : actions, anciennes versions et notes.
import { jourEtHeure } from '../lib/dates.js';
import { noter } from '../lib/historique.js';
import { $, el, lienBouton, option, urlDocuments, urlHistorique } from '../lib/outils.js';
import { donnees, enregistrer, surveiller, trouver } from '../lib/stockage.js';

const choisie = trouver(new URLSearchParams(location.search).get('id'));

function ligne({ c, h }) {
  const li = el('li'), infos = el('div'), actions = el('div', '', 'actions');
  infos.append(el('p', jourEtHeure(h.date), 'mono'), el('h2', c.entreprise), el('p', h.texte, 'lignes'));
  if (h.annonce) {
    const d = el('details');
    d.append(el('summary', 'Lire l’annonce'), el('p', h.annonce, 'lignes'));
    infos.append(d);
  }
  if (h.docs) actions.append(lienBouton('Voir cette version', urlDocuments(c.id, h.id), `Voir la version de ${c.entreprise} du ${jourEtHeure(h.date)}`));
  li.append(infos, actions);
  return li;
}

function afficher() {
  const lignes = (choisie ? [choisie] : donnees.candidatures)
    .flatMap((c) => c.historique.map((h) => ({ c, h })).reverse())
    .sort((a, b) => Date.parse(b.h.date) - Date.parse(a.h.date));
  $('lignes').replaceChildren(...lignes.map(ligne));
  $('vide').hidden = lignes.length > 0;
}

$('choix').append(option('Toutes les candidatures', ''), ...donnees.candidatures.map((c) => option(`${c.entreprise}, ${c.poste}`, c.id)));
$('choix').value = choisie?.id || '';
$('choix').onchange = (e) => { location.href = e.target.value ? urlHistorique(e.target.value) : '/historique/'; };
$('form-note').hidden = !choisie;
$('form-note').onsubmit = (e) => {
  e.preventDefault();
  const note = $('note').value.trim();
  if (!note) return;
  noter(choisie, 'note', 'Note : ' + note);
  if (enregistrer()) $('note').value = '';
  afficher();
};

surveiller();
afficher();
