import { DEFAULT_PROFILE, parseOptionalNumber, profileSchema, validateProfileForm } from '@/features/profile/profile';
import { rowToProfile } from '@/features/profile/profile-repository';

const form = (o: Partial<{ stepGoal: string; heightCm: string; weightKg: string }> = {}) => ({
  level: 'intermediaire' as const,
  stepGoal: '8000',
  heightCm: '',
  weightKg: '',
  ...o,
});

describe('profil', () => {
  it('accepte une saisie valide avec virgule décimale', () => {
    const r = validateProfileForm(DEFAULT_PROFILE, form({ heightCm: '172', weightKg: '64,5' }));
    expect(r).toEqual({
      ok: true,
      profile: { ...DEFAULT_PROFILE, level: 'intermediaire', stepGoal: 8000, heightCm: 172, weightKg: 64.5 },
    });
  });

  it.each([
    ['stepGoal', { stepGoal: '' }],
    ['stepGoal', { stepGoal: '999' }],
    ['stepGoal', { stepGoal: '6000.5' }],
    ['heightCm', { heightCm: '300' }],
    ['heightCm', { heightCm: 'abc' }],
    ['weightKg', { weightKg: '1e3' }],
    ['weightKg', { weightKg: '-60' }],
  ])('refuse %s invalide (%j)', (field, o) => {
    const r = validateProfileForm(DEFAULT_PROFILE, form(o));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toHaveProperty(field);
  });

  it('parse les nombres de façon stricte', () => {
    expect(parseOptionalNumber('  ')).toBeNull();
    expect(parseOptionalNumber('12,25')).toBe(12.25);
    expect(parseOptionalNumber('0x10')).toBeNaN();
    expect(parseOptionalNumber('Infinity')).toBeNaN();
  });

  it('le schéma refuse les valeurs hors bornes', () => {
    expect(profileSchema.safeParse({ ...DEFAULT_PROFILE, stepGoal: 60000 }).success).toBe(false);
  });

  it('une ligne SQL incohérente redonne le profil par défaut', () => {
    expect(rowToProfile(null)).toEqual(DEFAULT_PROFILE);
    expect(
      rowToProfile({
        level: 'expert',
        step_goal: 5000,
        height_cm: null,
        weight_kg: null,
        disclaimer_accepted_at: null,
      }),
    ).toEqual(DEFAULT_PROFILE);
  });
});
