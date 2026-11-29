import { deleteDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { deleteDatabaseKey, getOrCreateDatabaseKey, isValidDatabaseKey } from './key';
import { migrate } from './migrations';

export const DATABASE_NAME = 'axis.db';

export class EncryptionUnavailableError extends Error {
  constructor() {
    super("Le chiffrement de la base (SQLCipher) n'est pas disponible dans ce build.");
    this.name = 'EncryptionUnavailableError';
  }
}

/**
 * Ouverture sécurisée : clé SQLCipher en premier, vérification du chiffrement et de la clé,
 * puis migrations. Appelée par <SQLiteProvider onInit>.
 */
export async function initDatabase(db: SQLiteDatabase): Promise<void> {
  const key = await getOrCreateDatabaseKey();
  // Défense en profondeur : la clé est interpolée dans un PRAGMA, on revérifie son format.
  if (!isValidDatabaseKey(key)) throw new Error('Clé invalide');
  await db.execAsync(`PRAGMA key = "x'${key}'"`);

  const cipher = await db.getFirstAsync<{ cipher_version: string }>('PRAGMA cipher_version');
  if (!cipher?.cipher_version) {
    // Expo Go n'embarque pas SQLCipher : toléré en développement seulement.
    if (!__DEV__) throw new EncryptionUnavailableError();
    console.warn('[axis] SQLCipher absent : base NON chiffrée (développement uniquement).');
  }

  // Échoue avec « file is not a database » si la clé ne correspond pas.
  await db.getFirstAsync('SELECT count(*) AS n FROM sqlite_master');
  await db.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  await migrate(db);
}

/**
 * À passer à <SQLiteProvider onInit>. En cas d'échec, ferme la connexion (le fournisseur ne le fait
 * pas) afin qu'une réinitialisation puisse supprimer le fichier.
 */
export async function openSecureDatabase(db: SQLiteDatabase): Promise<void> {
  try {
    await initDatabase(db);
  } catch (e) {
    await db.closeAsync().catch(() => {});
    throw e;
  }
}

/** Supprime la base et sa clé (réinitialisation complète, irréversible). */
export async function resetDatabase(): Promise<void> {
  try {
    await deleteDatabaseAsync(DATABASE_NAME);
  } finally {
    await deleteDatabaseKey();
  }
}
