// Réglages du suivi : modifie les listes ici.

export const DELAI_RELANCE = 10; // jours après l'envoi

export const TYPES = ['Personnalisée', 'Spontanée'];
export const CONTRATS = ['Alternance', 'Stage', 'Alternance ou stage'];
export const STATUTS = [
  'Offre repérée', 'À contacter', 'Candidature en préparation', 'Candidature envoyée', 'En attente',
  'À relancer', 'Entretien', 'Acceptée', 'Refusée', 'Offre clôturée',
];
// Avec ces statuts, il n'y a plus de relance à faire
export const STATUTS_FINIS = ['Entretien', 'Acceptée', 'Refusée', 'Offre clôturée'];

// Champs d'une candidature : nom, texte affiché, type de champ
export const CHAMPS = [
  { nom: 'type', texte: 'Type de candidature', genre: 'choix', choix: TYPES },
  { nom: 'entreprise', texte: 'Entreprise', genre: 'text', requis: true },
  { nom: 'poste', texte: 'Poste', genre: 'text', requis: true },
  { nom: 'contrat', texte: 'Contrat', genre: 'choix', choix: CONTRATS },
  { nom: 'lieu', texte: 'Ville', genre: 'text' },
  { nom: 'lien', texte: 'Lien de l’offre ou du site', genre: 'url' },
  { nom: 'contact', texte: 'Contact', genre: 'text' },
  { nom: 'statut', texte: 'Statut', genre: 'choix', choix: STATUTS },
  { nom: 'envoi', texte: 'Date d’envoi', genre: 'date' },
  { nom: 'relance', texte: 'Date de relance', genre: 'date' },
  { nom: 'notes', texte: 'Notes', genre: 'long' },
];

// Questions de l'onglet Recherche
export const RECHERCHE = [
  { nom: 'activite', texte: 'Que fait l’entreprise ?' },
  { nom: 'projets', texte: 'Un projet ou un client qui me plaît' },
  { nom: 'valeurs', texte: 'Ses valeurs, son équipe' },
  { nom: 'besoins', texte: 'Ce qu’elle demande, ou ce dont elle peut avoir besoin' },
  { nom: 'raison', texte: 'Pourquoi elle m’intéresse', aide: 'Va dans la lettre et le mail. Écris une phrase complète.' },
  { nom: 'preuve', texte: 'Mon projet ou mon expérience qui correspond', aide: 'Va dans la lettre. Écris une phrase complète.' },
  { nom: 'apprendre', texte: 'Ce que je dois apprendre' },
  { nom: 'sources', texte: 'Mes sources' },
];
