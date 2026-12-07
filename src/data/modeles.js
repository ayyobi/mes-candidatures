// Textes de départ du CV, des lettres et des mails.
// Mots remplacés tout seuls : {entreprise} {poste} {ville} {raison} {preuve} {telephone}
// Le téléphone et la photo ne sont PAS ici : ils restent dans le navigateur.

export const MODELE_CV = {
  metier: "Développeuse web & UI/UX",
  recherche: "Alternance dès janvier 2027",
  ou: "ou stage du 30 mars au 5 juin 2027",
  tel: "",
  avecTel: true,
  avecPhoto: true,
  email: "ayyobinargis@gmail.com",
  site: "portfolio-nargis.ayyobi.fr",
  linkedin: "linkedin.com/in/nargis-ayyobi",
  github: "github.com/ayyobi",
  villes: "Montbéliard · Lons-le-Saunier",
  profil: "Étudiante en BUT MMI et titulaire d’un titre professionnel de développeuse web. J’aime participer à un projet du début à la fin : comprendre le besoin, dessiner l’interface dans Figma, puis la développer et la mettre en ligne.",
  projets: [
    {
      titre: "ZOZZO, application pour découvrir la langue des signes",
      info: "zozzo.fr",
      texte: "Projet d’équipe pour les 6-12 ans : leçons, quiz, histoires et suivi de progression. Mon rôle : code et interface.",
      outils: "Astro · Tailwind CSS · PocketBase · Netlify · VPS",
      on: true
    },
    {
      titre: "WashRoll, réservation de machines à laver",
      info: "washroll.ayyobi.fr",
      texte: "Application pour une résidence étudiante : état des machines, créneaux et réservations.",
      outils: "Astro · Tailwind CSS · PocketBase · VPS Ubuntu",
      on: true
    },
    {
      titre: "Olyvia, plateforme sur la ménopause",
      info: "olyvia.ayyobi.fr",
      texte: "Projet d’équipe : interface, identité visuelle et organisation des contenus.",
      outils: "WordPress · Figma",
      on: true
    },
    {
      titre: "TiK•TaK, boutique de montres personnalisables",
      info: "en cours",
      texte: "Projet universitaire e-commerce : parcours d’achat, maquettes et base de données.",
      outils: "Figma · modélisation de données",
      on: false
    },
    {
      titre: "Application de gestion de scolarité",
      info: "scolarite.ayyobi.fr",
      texte: "Projet universitaire : base de données, authentification et mise en ligne.",
      outils: "SQLite · SQL · Apache · GitHub Actions",
      on: false
    },
    {
      titre: "Rozana, application d’organisation",
      info: "en cours",
      texte: "Projet personnel pour gérer mes tâches, mon calendrier et mon budget.",
      outils: "Astro · Tailwind CSS · PocketBase",
      on: false
    }
  ],
  experiences: [
    {
      titre: "Stagiaire en agence web, DM Web",
      info: "2024 · 2 mois",
      texte: "Création et modification de sites WordPress, intégration de contenus. Lons-le-Saunier.",
      on: true
    },
    {
      titre: "Restauration, en parallèle de mes études",
      info: "en cours le week-end",
      texte: "Sakura Sushi actuellement, McDonald’s auparavant : travail en équipe, rythme et fiabilité.",
      on: true
    }
  ],
  formations: [
    {
      titre: "BUT Métiers du Multimédia et de l’Internet (MMI), 2e année",
      info: "depuis sept. 2025",
      texte: "IUT Nord Franche-Comté, Montbéliard",
      on: true
    },
    {
      titre: "Titre professionnel Développeur Web et Web Mobile, Bac+2",
      info: "2023",
      texte: "Lons-le-Saunier",
      on: true
    },
    {
      titre: "Baccalauréat général, Kaboul, Afghanistan",
      info: "",
      texte: "",
      on: true
    }
  ],
  plus: "HTML, CSS, JavaScript, Astro, Tailwind CSS, Figma, responsive design",
  projet: "TypeScript, PocketBase, SQL, API REST, WordPress, Git, GitHub, VPS",
  langues: "persan (langue maternelle), français (DELF B2), anglais (B1 à l’oral)"
};

export const MODELE_OFFRE = {
  lettre: {
    dest: "{entreprise}\n{ville}",
    lieu: "Montbéliard",
    objet: "Candidature : {poste}, dès janvier 2027",
    corps: "Madame, Monsieur,\n\nVotre offre « {poste} » m’intéresse. {raison}\n\nJe suis en deuxième année de BUT MMI à Montbéliard et j’ai un titre professionnel de développeuse web. Ce que je préfère, c’est passer de la maquette au site réel. Je développe en équipe ZOZZO, une application qui fait découvrir la langue des signes aux enfants. Elle est en ligne sur zozzo.fr.\n\n{preuve}\n\nMon stage chez DM Web m’a montré le quotidien d’une agence : j’y ai créé et modifié des sites WordPress. Chez {entreprise}, je pourrais aider à intégrer des maquettes, à adapter des pages au mobile et à corriger des bugs d’affichage.\n\nEn alternance, je serais en entreprise les jeudis et vendredis, selon le calendrier de mon IUT. Si ce n’est pas possible, je cherche aussi un stage du 30 mars au 5 juin 2027.\n\nJe serais heureuse de vous montrer mes projets lors d’un entretien.\n\nJe vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.\n\nNargis Ayyobi"
  },
  mail: {
    objet: "Candidature : {poste}, janvier 2027",
    corps: "Bonjour,\n\nÉtudiante en deuxième année de BUT MMI à Montbéliard, je cherche une alternance en développement web à partir de janvier 2027. Votre offre « {poste} » correspond à ma recherche. {raison}\n\nVous pouvez voir mes projets sur mon portfolio : https://portfolio-nargis.ayyobi.fr\nMon CV et ma lettre sont en pièces jointes. Si l’alternance n’est pas possible, je cherche aussi un stage du 30 mars au 5 juin.\n\nSeriez-vous disponible pour un court échange ?\n\nMerci pour votre lecture et bonne journée,\nNargis Ayyobi\n{telephone}"
  }
};

export const MODELE_SPONTANEE = {
  lettre: {
    dest: "{entreprise}\n{ville}",
    lieu: "Montbéliard",
    objet: "Candidature spontanée : alternance en développement web dès janvier 2027",
    corps: "Madame, Monsieur,\n\nJe vous écris pour vous proposer ma candidature en alternance. {raison}\n\nJe suis en deuxième année de BUT MMI à Montbéliard et j’ai un titre professionnel de développeuse web. Ce que je préfère, c’est passer de la maquette au site réel. Je développe en équipe ZOZZO, une application qui fait découvrir la langue des signes aux enfants. Elle est en ligne sur zozzo.fr.\n\n{preuve}\n\nMon stage chez DM Web m’a montré le quotidien d’une agence : j’y ai créé et modifié des sites WordPress. Chez {entreprise}, je pourrais aider à intégrer des maquettes, à adapter des pages au mobile et à corriger des bugs d’affichage.\n\nEn alternance, je serais en entreprise les jeudis et vendredis, selon le calendrier de mon IUT. Si ce n’est pas possible, je cherche aussi un stage du 30 mars au 5 juin 2027.\n\nJe serais heureuse de vous montrer mes projets lors d’un entretien.\n\nJe vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.\n\nNargis Ayyobi"
  },
  mail: {
    objet: "Candidature spontanée : alternance développement web, janvier 2027",
    corps: "Bonjour,\n\nÉtudiante en deuxième année de BUT MMI à Montbéliard, je cherche une alternance en développement web à partir de janvier 2027. {raison}\n\nVous pouvez voir mes projets sur mon portfolio : https://portfolio-nargis.ayyobi.fr\nMon CV et ma lettre sont en pièces jointes. Si l’alternance n’est pas possible, je cherche aussi un stage du 30 mars au 5 juin.\n\nJe n’ai pas vu d’offre publiée, mais accueillez-vous parfois des alternants ou des stagiaires ? Je serais heureuse d’en parler avec vous.\n\nMerci pour votre lecture et bonne journée,\nNargis Ayyobi\n{telephone}"
  }
};
