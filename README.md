# Mes candidatures

Application web pour suivre mes candidatures et adapter mon CV, ma lettre et mon mail à chaque entreprise.
Faite avec Astro, HTML, CSS et JavaScript, avec l'aide de l'IA Claude.

## Démarrer

Il faut Node.js 22.23.4 ou plus récent (`node -v` pour vérifier).

```bash
npm install
npm run dev
```

Ouvre ensuite http://localhost:4321. La première fois, clique sur **Restaurer** et choisis `mes-donnees-privees.json`
(fourni à côté de ce dossier) pour retrouver la photo, le téléphone et les premières candidatures.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Lance le site sur l'ordinateur |
| `npm test` | Vérifie la logique |
| `npm run build` | Crée le site final dans `dist/` |
| `npm run preview` | Affiche le site final |

## Organisation

```text
src/
├── pages/        Les 3 pages : suivi, documents, historique
├── layouts/      En-tête et menu communs
├── components/   Morceaux de page, rangés par page
├── scripts/      Ce qui se passe quand on clique
├── lib/          Logique : stockage, dates, historique, mots-clés, pages A4
├── data/         Textes et listes à modifier facilement
└── styles/       Base, éditeur, feuille A4, impression
tests/            Tests automatiques
```

## Modifier facilement

- Textes de départ du CV, des lettres et des mails : `src/data/modeles.js`
- Statuts, champs, questions de recherche, délai de relance : `src/data/reglages.js`
- Mots-clés cherchés dans les annonces : `src/data/mots-cles.js`
- Couleurs du site : le début de `src/styles/base.css`
- Apparence du CV et de la lettre : `src/styles/page-a4.css`

Un modèle déjà modifié dans le site est gardé dans le navigateur. Pour reprendre les textes de `modeles.js`,
choisis le modèle dans « CV et lettre », puis « Remettre le modèle d'origine ».

## Données personnelles

Les candidatures, la photo et le téléphone restent dans le navigateur. Ils ne sont pas dans le code ni sur Netlify.
Chaque navigateur et chaque adresse a ses propres données : utilise **Sauvegarder** et **Restaurer** pour les déplacer.
Ne mets jamais un fichier de sauvegarde sur GitHub.

## Mettre en ligne avec Netlify

1. Envoie le projet sur GitHub.
2. Dans Netlify, importe le dépôt. `netlify.toml` contient déjà les réglages.
3. Ouvre le site et restaure ta sauvegarde.
