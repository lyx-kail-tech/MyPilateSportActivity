import exercisesFile from './exercises.fr.json';
import { resolvePose, type ResolvedPose } from './figure/geometry.ts';
import { POSES, type PoseId } from './figure/poses.ts';
import principlesFile from './principles.fr.json';
import { exerciseFileSchema, principleFileSchema, type Exercise, type Goal, type Principle, type Zone } from './schema';

/**
 * Contenu embarqué, validé au chargement : un fichier invalide fait échouer les tests et
 * l'application en développement plutôt que d'afficher des données incohérentes.
 */
function loadExercises(): readonly Exercise[] {
  const parsed = exerciseFileSchema.parse(exercisesFile);
  const ids = new Set<string>();
  for (const e of parsed.exercises) {
    if (ids.has(e.id)) throw new Error(`Identifiant d'exercice en double : ${e.id}`);
    ids.add(e.id);
  }
  return Object.freeze(parsed.exercises);
}

function loadPrinciples(): readonly Principle[] {
  const parsed = principleFileSchema.parse(principlesFile);
  if (new Set(parsed.principles.map((p) => p.id)).size !== parsed.principles.length) {
    throw new Error('Principe en double');
  }
  return Object.freeze(parsed.principles);
}

export const CONTENT_FORMAT_VERSION = exercisesFile.formatVersion;
export const EXERCISES = loadExercises();
export const PRINCIPLES = loadPrinciples();

const byId = new Map(EXERCISES.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise | undefined {
  return byId.get(id);
}

export function getPrinciple(id: string): Principle | undefined {
  return PRINCIPLES.find((p) => p.id === id);
}

const resolvedCache = new Map<string, ResolvedPose>();
export function getResolvedPoses(exercise: Exercise): ResolvedPose[] {
  return exercise.poses.map((id) => {
    let r = resolvedCache.get(id);
    if (!r) {
      r = resolvePose(POSES[id as PoseId]);
      resolvedCache.set(id, r);
    }
    return r;
  });
}

export interface ExerciseFilter {
  level?: Exercise['level'] | null;
  zone?: Zone | null;
  goal?: Goal | null;
  query?: string;
}

/** Normalise pour une recherche insensible à la casse et aux accents. */
export function normalize(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function filterExercises(list: readonly Exercise[], f: ExerciseFilter): Exercise[] {
  const q = normalize((f.query ?? '').slice(0, 50));
  return list.filter(
    (e) =>
      (!f.level || e.level === f.level) &&
      (!f.zone || e.zones.includes(f.zone)) &&
      (!f.goal || e.goals.includes(f.goal)) &&
      (q === '' || normalize(`${e.name} ${e.classicName}`).includes(q)),
  );
}

/** Choix déterministe « du jour » (même résultat toute la journée). */
export function pickOfTheDay<T>(list: readonly T[], date: Date): T | undefined {
  if (list.length === 0) return undefined;
  const dayIndex = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return list[dayIndex % list.length];
}
