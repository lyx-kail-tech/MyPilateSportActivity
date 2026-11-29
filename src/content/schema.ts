import { z } from 'zod';

import { POSE_IDS } from './figure/poses.ts';

export const ZONES = ['abdos', 'dos', 'fessiers', 'jambes', 'bras', 'corps'] as const;
export const GOALS = ['posture', 'dos', 'souplesse', 'renforcement', 'detente'] as const;
export const PRINCIPLE_IDS = ['respiration', 'centrage', 'controle', 'concentration', 'precision', 'fluidite'] as const;
export const EXERCISE_LEVELS = ['debutant', 'intermediaire', 'avance'] as const;

export type Zone = (typeof ZONES)[number];
export type Goal = (typeof GOALS)[number];

export const ZONE_LABELS: Record<Zone, string> = {
  abdos: 'Abdos',
  dos: 'Dos',
  fessiers: 'Fessiers',
  jambes: 'Jambes',
  bras: 'Bras',
  corps: 'Corps entier',
};

export const GOAL_LABELS: Record<Goal, string> = {
  posture: 'Posture',
  dos: 'Soulager le dos',
  souplesse: 'Souplesse',
  renforcement: 'Renforcement',
  detente: 'Détente',
};

const semver = z.string().regex(/^\d+\.\d+\.\d+$/, 'Version x.y.z attendue');
const text = z.string().trim().min(1).max(400);
const poseId = z.enum(POSE_IDS as [string, ...string[]]);

export const exerciseSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]{2,40}$/),
  name: z.string().trim().min(2).max(60),
  classicName: z.string().trim().min(2).max(60),
  level: z.enum(EXERCISE_LEVELS),
  zones: z.array(z.enum(ZONES)).min(1),
  goals: z.array(z.enum(GOALS)).min(1),
  principles: z.array(z.enum(PRINCIPLE_IDS)).min(1),
  durationSec: z.number().int().min(10).max(600),
  repetitions: z.string().trim().min(1).max(80),
  poses: z.array(poseId).min(2).max(4),
  frameMs: z.number().int().min(300).max(6000),
  summary: text,
  steps: z.array(text).min(2).max(8),
  breathing: text,
  mistakes: z.array(text).min(1),
  precautions: z.array(text).min(1),
});

export const exerciseFileSchema = z.object({
  formatVersion: semver,
  exercises: z.array(exerciseSchema).min(1),
});

export const principleSchema = z.object({
  id: z.enum(PRINCIPLE_IDS),
  name: z.string().min(2).max(40),
  summary: text,
  detail: text,
});

export const principleFileSchema = z.object({
  formatVersion: semver,
  principles: z.array(principleSchema).length(PRINCIPLE_IDS.length),
});

export type Exercise = z.infer<typeof exerciseSchema>;
export type Principle = z.infer<typeof principleSchema>;
