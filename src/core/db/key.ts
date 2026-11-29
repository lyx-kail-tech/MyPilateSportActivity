import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

/**
 * Clé de chiffrement SQLCipher : 256 bits aléatoires, générés au premier lancement
 * et conservés dans le Keystore Android / Keychain iOS (jamais dans la base ni dans les logs).
 */
const KEY_NAME = 'axis.db.key.v1';
const KEY_FORMAT = /^[0-9a-f]{64}$/;
const STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export class DatabaseKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseKeyError';
  }
}

export function isValidDatabaseKey(key: string): boolean {
  return KEY_FORMAT.test(key);
}

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function getOrCreateDatabaseKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(KEY_NAME, STORE_OPTIONS);
  if (existing !== null) {
    // Ne jamais régénérer en silence : une nouvelle clé rendrait la base illisible.
    if (!isValidDatabaseKey(existing)) throw new DatabaseKeyError('Clé de chiffrement illisible.');
    return existing;
  }
  const key = bytesToHex(await Crypto.getRandomBytesAsync(32));
  if (!isValidDatabaseKey(key)) throw new DatabaseKeyError('Génération de clé invalide.');
  await SecureStore.setItemAsync(KEY_NAME, key, STORE_OPTIONS);
  return key;
}

export async function deleteDatabaseKey(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_NAME, STORE_OPTIONS);
}
