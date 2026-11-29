import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import { DatabaseKeyError, bytesToHex, getOrCreateDatabaseKey, isValidDatabaseKey } from '@/core/db/key';
import { DB_SCHEMA_VERSION, DatabaseTooNewError, MIGRATIONS, migrate, type MigratableDb } from '@/core/db/migrations';

jest.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'wu',
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('expo-crypto', () => ({ getRandomBytesAsync: jest.fn() }));

const store = SecureStore as jest.Mocked<typeof SecureStore>;
const crypto = Crypto as jest.Mocked<typeof Crypto>;

describe('clé de chiffrement', () => {
  beforeEach(() => jest.resetAllMocks());

  it('génère 256 bits aléatoires et les range dans le Keystore', async () => {
    store.getItemAsync.mockResolvedValue(null);
    crypto.getRandomBytesAsync.mockResolvedValue(new Uint8Array(32).fill(0xab));
    const key = await getOrCreateDatabaseKey();
    expect(key).toBe('ab'.repeat(32));
    expect(crypto.getRandomBytesAsync).toHaveBeenCalledWith(32);
    expect(store.setItemAsync).toHaveBeenCalledWith('axis.db.key.v1', key, { keychainAccessible: 'wu' });
  });

  it('réutilise la clé existante', async () => {
    store.getItemAsync.mockResolvedValue('0f'.repeat(32));
    await expect(getOrCreateDatabaseKey()).resolves.toBe('0f'.repeat(32));
    expect(store.setItemAsync).not.toHaveBeenCalled();
  });

  it('refuse une clé corrompue sans la remplacer', async () => {
    store.getItemAsync.mockResolvedValue(`x'; DROP TABLE profile; --`);
    await expect(getOrCreateDatabaseKey()).rejects.toBeInstanceOf(DatabaseKeyError);
    expect(store.setItemAsync).not.toHaveBeenCalled();
  });

  it('valide le format hexadécimal', () => {
    expect(bytesToHex(new Uint8Array([0, 15, 255]))).toBe('000fff');
    expect(isValidDatabaseKey('a'.repeat(64))).toBe(true);
    expect(isValidDatabaseKey('A'.repeat(64))).toBe(false);
    expect(isValidDatabaseKey('a'.repeat(63))).toBe(false);
  });
});

function fakeDb(userVersion: number) {
  const executed: string[] = [];
  const db: MigratableDb = {
    getFirstAsync: async <T>() => ({ user_version: userVersion }) as T,
    execAsync: async (sql: string) => {
      executed.push(sql.trim());
    },
    withTransactionAsync: async (task) => task(),
  };
  return { db, executed };
}

describe('migrations', () => {
  it('numéros croissants et continus à partir de 1', () => {
    MIGRATIONS.forEach((m, i) => expect(m.version).toBe(i + 1));
    expect(DB_SCHEMA_VERSION).toBe(MIGRATIONS.length);
  });

  it('applique toutes les migrations sur une base neuve', async () => {
    const { db, executed } = fakeDb(0);
    await migrate(db);
    expect(executed.filter((s) => s.startsWith('PRAGMA user_version'))).toHaveLength(MIGRATIONS.length);
    expect(executed.at(-1)).toBe(`PRAGMA user_version = ${DB_SCHEMA_VERSION}`);
  });

  it('ne refait rien sur une base à jour', async () => {
    const { db, executed } = fakeDb(DB_SCHEMA_VERSION);
    await migrate(db);
    expect(executed).toHaveLength(0);
  });

  it('refuse une base plus récente que l’application', async () => {
    const { db } = fakeDb(DB_SCHEMA_VERSION + 1);
    await expect(migrate(db)).rejects.toBeInstanceOf(DatabaseTooNewError);
  });
});
