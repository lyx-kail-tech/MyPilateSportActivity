# Journal des modifications

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), versions selon
[docs/VERSIONNAGE.md](docs/VERSIONNAGE.md).

## [Non publié]

### Ajouté
- Accroche « May the core be with you. » sur l'écran d'accueil, dans « À propos » et dans le README.

### Corrigé
- Build EAS impossible depuis GitHub : l'application est reliée au projet Expo `axis`
  (compte `lyx-kail-tech`, `owner` et `extra.eas.projectId` dans `app.config.ts`).

## [0.1.0] - 2026-11-28

### Ajouté
- Socle de l'application Axis (React Native + Expo SDK 58, TypeScript strict, Expo Router).
- Navigation en 4 onglets : Accueil, Pilates, Activité, Réglages.
- Premier lancement : présentation, engagement de confidentialité et précautions à accepter.
- Base locale SQLite chiffrée (SQLCipher), clé de 256 bits dans le Keystore Android, migrations numérotées
  (schéma de données 1).
- Profil : niveau, objectif de pas, taille et poids facultatifs, avec validation des saisies.
- Bibliothèque de 18 exercices de Pilates au tapis : recherche, filtres par niveau et par zone.
- Fiches d'exercice : illustration animée originale, déroulé, respiration, erreurs fréquentes, précautions,
  principes travaillés. Respect du réglage « réduire les animations ».
- Page des 6 principes du Pilates, principe et exercice du jour sur l'Accueil.
- Réglages : profil, effacement de toutes les données, écran « À propos » avec les numéros de version
  (application, format du contenu 1.0.0, schéma de données).
- Logo Axis (variante B) et icônes Android.
- Qualité : ESLint, Prettier, tests Jest, intégration continue GitHub Actions.
