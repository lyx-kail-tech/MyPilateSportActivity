import { z } from 'zod';

export const LEVELS = ['debutant', 'intermediaire', 'avance'] as const;
export type Level = (typeof LEVELS)[number];

export const LEVEL_LABELS: Record<Level, string> = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
};

/** Bornes partagées entre le formulaire, la validation et les CHECK SQL. */
export const LIMITS = {
  stepGoal: { min: 1000, max: 50000 },
  heightCm: { min: 100, max: 250 },
  weightKg: { min: 30, max: 250 },
} as const;

export const profileSchema = z.object({
  level: z.enum(LEVELS),
  stepGoal: z.number().int().min(LIMITS.stepGoal.min).max(LIMITS.stepGoal.max),
  heightCm: z.number().int().min(LIMITS.heightCm.min).max(LIMITS.heightCm.max).nullable(),
  weightKg: z.number().min(LIMITS.weightKg.min).max(LIMITS.weightKg.max).nullable(),
  disclaimerAcceptedAt: z.iso.datetime().nullable(),
});

export type Profile = z.infer<typeof profileSchema>;

export const DEFAULT_PROFILE: Profile = {
  level: 'debutant',
  stepGoal: 6000,
  heightCm: null,
  weightKg: null,
  disclaimerAcceptedAt: null,
};

/**
 * Convertit une saisie texte (formulaire) en nombre, ou null si vide.
 * Accepte la virgule décimale française. Renvoie NaN si la saisie est invalide.
 */
export function parseOptionalNumber(input: string): number | null {
  const s = input.trim().replace(',', '.');
  if (s === '') return null;
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(s)) return Number.NaN;
  return Number(s);
}

export type ProfileFormErrors = Partial<Record<'stepGoal' | 'heightCm' | 'weightKg', string>>;

/** Valide la saisie du formulaire et renvoie soit un profil, soit des messages d'erreur en français. */
export function validateProfileForm(
  base: Profile,
  form: { level: Level; stepGoal: string; heightCm: string; weightKg: string },
): { ok: true; profile: Profile } | { ok: false; errors: ProfileFormErrors } {
  const errors: ProfileFormErrors = {};
  const stepGoal = parseOptionalNumber(form.stepGoal);
  const heightCm = parseOptionalNumber(form.heightCm);
  const weightKg = parseOptionalNumber(form.weightKg);

  const inRange = (v: number, r: { min: number; max: number }) => v >= r.min && v <= r.max;

  if (stepGoal === null || !Number.isInteger(stepGoal) || !inRange(stepGoal, LIMITS.stepGoal)) {
    errors.stepGoal = `Entre ${LIMITS.stepGoal.min} et ${LIMITS.stepGoal.max} pas.`;
  }
  if (heightCm !== null && (!Number.isInteger(heightCm) || !inRange(heightCm, LIMITS.heightCm))) {
    errors.heightCm = `Entre ${LIMITS.heightCm.min} et ${LIMITS.heightCm.max} cm, ou vide.`;
  }
  if (weightKg !== null && (Number.isNaN(weightKg) || !inRange(weightKg, LIMITS.weightKg))) {
    errors.weightKg = `Entre ${LIMITS.weightKg.min} et ${LIMITS.weightKg.max} kg, ou vide.`;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const parsed = profileSchema.safeParse({
    ...base,
    level: form.level,
    stepGoal,
    heightCm,
    weightKg,
  });
  if (!parsed.success) return { ok: false, errors: { stepGoal: 'Saisie invalide.' } };
  return { ok: true, profile: parsed.data };
}
