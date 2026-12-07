// Dates au format AAAA-MM-JJ, dans le fuseau horaire de l'ordinateur.

export const dateLocale = (d = new Date()) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function ajouterJours(date, jours) {
  const d = new Date(date + 'T12:00');
  d.setDate(d.getDate() + jours);
  return dateLocale(d);
}

export const enFrancais = (date) => (date ? date.split('-').reverse().join('/') : '');

export const jourComplet = (date) =>
  new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export const jourEtHeure = (date) =>
  new Date(date).toLocaleString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
