import Constants from 'expo-constants';

import { CONTENT_FORMAT_VERSION } from '@/content/catalog';
import { DB_SCHEMA_VERSION } from '@/core/db/migrations';

/**
 * Versions affichées dans « À propos ».
 * - appVersion : source unique package.json, injectée par app.config.ts.
 * - contentFormat : format des fichiers d'exercices (x.y.z propre).
 * - dbSchema : numéro de migration de la base locale.
 */
export function getVersions() {
  return {
    appVersion: Constants.expoConfig?.version ?? 'inconnue',
    contentFormat: CONTENT_FORMAT_VERSION,
    dbSchema: DB_SCHEMA_VERSION,
  };
}
