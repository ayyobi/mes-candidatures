// Export du suivi en CSV (Excel, Google Sheets).
import { CHAMPS } from '../data/reglages.js';

function cellule(valeur) {
  // L'apostrophe évite qu'un texte soit lu comme une formule par le tableur
  return '"' + String(valeur || '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""') + '"';
}

export function versCSV(candidatures) {
  const lignes = [CHAMPS.map((c) => c.texte), ...candidatures.map((x) => CHAMPS.map((c) => x[c.nom]))];
  return '﻿' + lignes.map((l) => l.map(cellule).join(';')).join('\r\n');
}
