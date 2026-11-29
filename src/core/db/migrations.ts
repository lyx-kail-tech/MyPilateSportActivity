/**
 * Migrations de la base locale. Une migration n'est jamais modifiée après publication :
 * on en ajoute une nouvelle. Le numéro appliqué est stocké dans PRAGMA user_version.
 */
export interface Migration {
  readonly version: number;
  readonly name: string;
  readonly sql: string;
}

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'profil',
    sql: `
      CREATE TABLE profile (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        level TEXT NOT NULL DEFAULT 'debutant'
          CHECK (level IN ('debutant', 'intermediaire', 'avance')),
        step_goal INTEGER NOT NULL DEFAULT 6000 CHECK (step_goal BETWEEN 1000 AND 50000),
        height_cm INTEGER CHECK (height_cm IS NULL OR height_cm BETWEEN 100 AND 250),
        weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg BETWEEN 30 AND 250),
        disclaimer_accepted_at TEXT,
        updated_at TEXT NOT NULL
      );
      INSERT INTO profile (id, updated_at) VALUES (1, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
    `,
  },
];

export const DB_SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

/** Sous-ensemble de SQLiteDatabase utilisé ici (facilite les tests). */
export interface MigratableDb {
  getFirstAsync<T>(source: string): Promise<T | null>;
  execAsync(source: string): Promise<void>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export class DatabaseTooNewError extends Error {
  constructor(found: number) {
    super(`La base (schéma ${found}) est plus récente que l'application (schéma ${DB_SCHEMA_VERSION}).`);
    this.name = 'DatabaseTooNewError';
  }
}

export async function migrate(db: MigratableDb): Promise<number> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current > DB_SCHEMA_VERSION) throw new DatabaseTooNewError(current);

  for (const m of MIGRATIONS) {
    if (m.version <= current) continue;
    if (!Number.isInteger(m.version) || m.version < 1) throw new Error(`Migration invalide : ${m.version}`);
    await db.withTransactionAsync(async () => {
      await db.execAsync(m.sql);
      // m.version est une constante entière vérifiée ci-dessus (pas de donnée externe).
      await db.execAsync(`PRAGMA user_version = ${m.version}`);
    });
  }
  return DB_SCHEMA_VERSION;
}
