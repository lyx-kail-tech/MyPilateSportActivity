import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_PROFILE, profileSchema, type Profile } from './profile';

interface ProfileRow {
  level: string;
  step_goal: number;
  height_cm: number | null;
  weight_kg: number | null;
  disclaimer_accepted_at: string | null;
}

export function rowToProfile(row: ProfileRow | null): Profile {
  if (!row) return DEFAULT_PROFILE;
  const parsed = profileSchema.safeParse({
    level: row.level,
    stepGoal: row.step_goal,
    heightCm: row.height_cm,
    weightKg: row.weight_kg,
    disclaimerAcceptedAt: row.disclaimer_accepted_at,
  });
  // Ligne incohérente (ne devrait pas arriver grâce aux CHECK SQL) : valeurs par défaut.
  return parsed.success ? parsed.data : DEFAULT_PROFILE;
}

export async function loadProfile(db: SQLiteDatabase): Promise<Profile> {
  const row = await db.getFirstAsync<ProfileRow>(
    'SELECT level, step_goal, height_cm, weight_kg, disclaimer_accepted_at FROM profile WHERE id = 1',
  );
  return rowToProfile(row);
}

export async function saveProfile(db: SQLiteDatabase, profile: Profile): Promise<Profile> {
  const p = profileSchema.parse(profile); // refuse toute valeur hors bornes
  await db.runAsync(
    `UPDATE profile SET level = ?, step_goal = ?, height_cm = ?, weight_kg = ?,
       disclaimer_accepted_at = ?, updated_at = ? WHERE id = 1`,
    [p.level, p.stepGoal, p.heightCm, p.weightKg, p.disclaimerAcceptedAt, new Date().toISOString()],
  );
  return p;
}

/** Efface les données personnelles (profil remis à zéro) puis compacte le fichier. */
export async function wipePersonalData(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE profile SET level = 'debutant', step_goal = 6000, height_cm = NULL, weight_kg = NULL,
         disclaimer_accepted_at = NULL, updated_at = ? WHERE id = 1`,
      [new Date().toISOString()],
    );
  });
  await db.execAsync('VACUUM');
}
