# Architecture d'Axis

Application mobile **Pilates + podomètre**, Android d'abord, 100 % locale.

## Choix techniques

| Sujet | Choix |
|---|---|
| Framework | React Native 0.88 + Expo SDK 58, TypeScript strict |
| Navigation | Expo Router (fichiers dans `src/app/`), onglets natifs |
| Données | expo-sqlite avec SQLCipher ; clé dans expo-secure-store (Keystore) ; migrations SQL numérotées |
| Contenu | JSON embarqués validés par zod au chargement (`src/content/`) |
| Illustrations | Silhouette vectorielle originale (react-native-svg), animée par Reanimated entre 2 ou 3 poses |
| Build | EAS Build (cloud) : profils `development`, `preview` (APK), `production` |
| Qualité | ESLint, Prettier, Jest, GitHub Actions |

## Arborescence

```
src/
├─ app/                    # écrans (Expo Router)
│  ├─ _layout.tsx          # thème, base chiffrée, garde « premier lancement »
│  ├─ bienvenue.tsx        # précautions + confidentialité
│  └─ (tabs)/              # Accueil, pilates/, activite, reglages/
├─ content/
│  ├─ exercises.fr.json    # 18 exercices (format 1.0.0)
│  ├─ principles.fr.json   # 6 principes
│  ├─ schema.ts            # schémas zod + libellés
│  ├─ catalog.ts           # chargement validé, filtres, « du jour »
│  └─ figure/              # géométrie de la silhouette + bibliothèque de poses
├─ core/
│  ├─ db/                  # clé, ouverture chiffrée, migrations
│  └─ version.ts           # versions affichées
├─ features/
│  ├─ app/                 # écran d'erreur de base
│  ├─ pilates/             # illustration animée, carte d'exercice
│  └─ profile/             # modèle, validation, dépôt SQL, contexte React
└─ ui/                     # thème clair/sombre, composants
```

## Base de données

Ouverture (`initDatabase`) : `PRAGMA key` en premier → vérification que SQLCipher est présent (sinon
refus hors développement) → lecture test (clé correcte ?) → `foreign_keys`, WAL → migrations.

| Schéma | Tables |
|---|---|
| 1 (0.1.0) | `profile` (ligne unique, contraintes CHECK = bornes de validation) |
| prévu 0.2.0 | `workout_log`, `workout_log_item` |
| prévu 0.3.0 | `step_day` |
| prévu 0.5.0 | `custom_session`, `custom_session_item`, `reminder` |

## Illustrations

Une pose = position du bassin + angles (tronc, tête) + membres définis par angles ou par une cible
main/pied (cinématique inverse). L'animation interpole les angles : les membres gardent leur longueur.
`npm run render:poses` exporte toutes les poses dans `docs/poses/` pour vérification visuelle.

## Sécurité

Voir `docs/CONFIDENTIALITE.md`. Points clés : pas de réseau en production, base chiffrée, clé non
exportable, `allowBackup=false`, permissions Android inutiles retirées, paramètres d'URL traités comme
non fiables, saisies validées, pas de `console.log` (règle ESLint), `npm audit` en CI.

## Feuille de route

| Version | Contenu |
|---|---|
| **0.1.0** | Socle, base chiffrée, bibliothèque d'exercices et fiches illustrées |
| 0.2.0 | Lecteur de séance (minuteur, repos, sons) et séances préconstruites |
| 0.3.0 | Podomètre (Health Connect + temps réel), objectif, anneau |
| 0.4.0 | Tableau de bord, historique, statistiques |
| 0.5.0 | Rappels et créateur de séance |
