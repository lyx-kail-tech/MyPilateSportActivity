# Versionnage d'Axis

Ce document précise, pour ce dépôt, les règles générales de versionnage du projet. Il prime sur elles en
cas de doute.

## Numéros

| Élément | Où | Format | Valeur actuelle |
|---|---|---|---|
| Application | `package.json` → `version` (**source unique**) | x.y.z (`-rc.N` possible) | voir package.json |
| Format du contenu (exercices, principes) | `formatVersion` des fichiers `src/content/*.fr.json` | x.y.z | 1.0.0 |
| Schéma de la base locale | `src/core/db/migrations.ts` (`PRAGMA user_version`) | entier croissant | 1 |

- **z** : correctif (bug, texte, doc, réglage, petite amélioration). Cas par défaut.
- **y** : nouvelle fonction ou nouvel écran compatible ; z repart à 0.
- **x** : rupture (format de données, schéma incompatible, refonte) ; y et z repartent à 0.
- Une version = un lot court et cohérent. Deux fonctions indépendantes = deux versions.
- Un numéro ne recule jamais et n'est jamais réutilisé.

## Recopies (jamais éditées à la main)

- `app.config.ts` lit `package.json` : version affichée, `versionCode` Android
  (`x*1 000 000 + y*10 000 + z*100 + 99`, ou `+ N` pour `-rc.N`), `buildNumber` iOS.
- L'écran Réglages › À propos affiche la version de l'application, du format de contenu et du schéma.
- `tests/version.test.ts` vérifie la concordance (package.json, app.config, CHANGELOG, contenu).
- La CI vérifie que le tag `vX.Y.Z` correspond à `package.json`.

## Processus

1. Au début d'un lot : proposer « version actuelle → proposée, type (z/y/x), raison, composants » et
   attendre l'accord. Sans accord, noter les changements sous « Non publié » dans `CHANGELOG.md`.
2. Développer sur une branche `feat/…` ou `fix/…`, commits au format `type: résumé` en français.
3. Revue de code (rapport dans `docs/revues/`), `npm run check` vert.
4. Après accord : mettre à jour `package.json` et `CHANGELOG.md` (entrée datée : Ajouté / Modifié /
   Corrigé / Supprimé), fusionner dans `main`, tag annoté `vX.Y.Z`, push du tag.
5. Pas de nouveau tag si la version n'a pas changé.

## Évolutions futures

- Schéma de base : toute modification passe par une **nouvelle** migration (jamais de modification d'une
  migration publiée). Si une migration n'est pas rétro-compatible avec l'export de données, c'est un x.
- Le podomètre (0.3.0) ne dépend d'aucun serveur ; si un jour une API est ajoutée, elle aura son propre
  numéro x.y.z exposé par `GET /health` et affiché dans « À propos ».
