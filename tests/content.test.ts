import { EXERCISES, PRINCIPLES, filterExercises, getExercise, normalize, pickOfTheDay } from '@/content/catalog';
import { POSES } from '@/content/figure/poses';
import { PRINCIPLE_IDS } from '@/content/schema';

describe('contenu Pilates', () => {
  it('charge au moins 15 exercices valides et uniques', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(15);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
  });

  it('référence uniquement des poses existantes', () => {
    for (const e of EXERCISES) for (const p of e.poses) expect(POSES).toHaveProperty(p);
  });

  it('couvre les 3 niveaux', () => {
    const levels = new Set(EXERCISES.map((e) => e.level));
    expect([...levels].sort()).toEqual(['avance', 'debutant', 'intermediaire']);
  });

  it('contient les 6 principes', () => {
    expect(PRINCIPLES.map((p) => p.id).sort()).toEqual([...PRINCIPLE_IDS].sort());
  });

  it('chaque exercice a au moins une précaution', () => {
    for (const e of EXERCISES) expect(e.precautions.length).toBeGreaterThan(0);
  });
});

describe('recherche et filtres', () => {
  it('ignore casse et accents', () => {
    expect(normalize('Étirement')).toBe('etirement');
    const r = filterExercises(EXERCISES, { query: 'ETIREMENT' });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((e) => normalize(e.name).includes('etirement'))).toBe(true);
  });

  it('filtre par niveau et par zone', () => {
    const r = filterExercises(EXERCISES, { level: 'debutant', zone: 'dos' });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((e) => e.level === 'debutant' && e.zones.includes('dos'))).toBe(true);
  });

  it('trouve par nom classique', () => {
    expect(filterExercises(EXERCISES, { query: 'hundred' }).map((e) => e.id)).toContain('hundred');
  });

  it('renvoie undefined pour un identifiant inconnu', () => {
    expect(getExercise('../../etc/passwd')).toBeUndefined();
  });

  it('choix du jour stable sur une journée', () => {
    const a = pickOfTheDay([1, 2, 3], new Date(2026, 10, 28, 8));
    const b = pickOfTheDay([1, 2, 3], new Date(2026, 10, 28, 22));
    expect(a).toBe(b);
    expect(pickOfTheDay([], new Date())).toBeUndefined();
  });
});
