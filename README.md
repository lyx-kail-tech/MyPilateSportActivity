<p align="center"><img src="assets/brand/axis-logo-256.png" width="96" alt="Logo Axis"></p>

# Axis — Pilates et suivi d'activité

> *May the core be with you.*

Application mobile personnelle (Android d'abord) : exercices de Pilates au tapis illustrés et animés,
puis podomètre. **Sans compte, sans serveur, sans publicité** : les données restent sur le téléphone,
dans une base chiffrée.

Version : voir `package.json` · Journal : [CHANGELOG.md](CHANGELOG.md) ·
Architecture : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
Versionnage : [docs/VERSIONNAGE.md](docs/VERSIONNAGE.md) ·
Confidentialité : [docs/CONFIDENTIALITE.md](docs/CONFIDENTIALITE.md)

## Prérequis (Windows)

- [Node.js 22 LTS](https://nodejs.org/) et Git.
- Un compte Expo (gratuit) pour les builds en ligne.
- Conseil : ne placez pas `node_modules` dans un dossier synchronisé (Synology Drive) ; excluez-le de la
  synchronisation ou clonez le dépôt hors du dossier synchronisé.

## Installation

```powershell
git clone https://github.com/lyx-kail-tech/MyPilateSportActivity.git
cd MyPilateSportActivity
npm ci
npm run check        # lint + types + tests
```

## Obtenir l'APK à installer sur le téléphone

```powershell
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Le projet est déjà relié au projet Expo `axis` du compte `lyx-kail-tech` (`app.config.ts`). Sans outil
local, le build peut aussi être lancé depuis expo.dev › projet axis › Builds › « Build from GitHub »
(profil `preview`, plateforme Android).

À la fin du build, ouvrez le lien sur le téléphone, téléchargez l'APK et autorisez l'installation depuis
cette source. Le profil `preview` produit une app **sans accès Internet**.

## Développement

```powershell
npx eas-cli@latest build -p android --profile development   # client de développement, une fois
npm start                                                   # puis ouvrir le projet dans ce client
```

> Expo Go ne contient pas SQLCipher : la base n'y serait pas chiffrée (toléré en développement seulement,
> un avertissement est affiché). Les builds `preview`/`production` refusent de démarrer sans chiffrement.

| Commande | Rôle |
|---|---|
| `npm run lint` | ESLint (règles de sécurité incluses) |
| `npm run typecheck` | TypeScript strict |
| `npm test` | Tests Jest |
| `npm run check` | Les trois à la suite (comme la CI) |
| `npm run render:poses` | Exporte les illustrations dans `docs/poses/` |

## Contenu

Textes d'exercices et illustrations originaux, créés pour Axis. Les exercices sont généraux et ne
remplacent pas l'avis d'un professionnel de santé.
