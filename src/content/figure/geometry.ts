/**
 * Silhouette en vue de profil, décrite par des angles (cinématique directe) ou par une cible
 * de main/pied (cinématique inverse à 2 segments). Les longueurs restent constantes pendant
 * l'animation car on interpole des angles, pas des positions.
 *
 * Fichier sans dépendance (utilisable dans Reanimated, Jest et le script d'export SVG).
 * Les fonctions marquées 'worklet' tournent sur le thread UI.
 *
 * Repère : boîte 200 x 120, y vers le bas, tapis à y = 100. Angles en degrés, 0 = vers la droite,
 * 90 = vers le bas.
 */
export type Vec = readonly [number, number];

export type LimbSpec = { readonly angles: readonly [number, number] } | { readonly to: Vec; readonly bend: 1 | -1 };

export interface PoseSpec {
  readonly hip: Vec;
  /** Angle hanche -> épaules. */
  readonly torso: number;
  /** Courbure du dos : décalage du milieu du tronc (positif = vers le haut de l'écran pour un tronc vers la gauche). */
  readonly arch?: number;
  /** Angle épaules -> tête. */
  readonly head: number;
  readonly armF: LimbSpec;
  readonly armB: LimbSpec;
  readonly legF: LimbSpec;
  readonly legB: LimbSpec;
}

export interface ResolvedPose {
  hip: [number, number];
  torso: number;
  arch: number;
  head: number;
  armF: [number, number];
  armB: [number, number];
  legF: [number, number];
  legB: [number, number];
}

export const LENGTHS = { torso: 38, neck: 12, upperArm: 18, foreArm: 17, thigh: 27, shin: 26 } as const;
export const HEAD_RADIUS = 6.5;
export const FLOOR_Y = 100;

const DEG = Math.PI / 180;

export function dir(angle: number): [number, number] {
  'worklet';
  return [Math.cos(angle * DEG), Math.sin(angle * DEG)];
}

function add(p: Vec, angle: number, len: number): [number, number] {
  'worklet';
  const d = dir(angle);
  return [p[0] + d[0] * len, p[1] + d[1] * len];
}

/** Cinématique inverse à 2 segments : renvoie les angles absolus [segment1, segment2]. */
export function solveTwoBone(root: Vec, target: Vec, l1: number, l2: number, bend: 1 | -1): [number, number] {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const reach = Math.hypot(dx, dy);
  const d = Math.min(Math.max(reach, Math.abs(l1 - l2) + 1e-6), l1 + l2 - 1e-6);
  const base = Math.atan2(dy, dx) / DEG;
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const alpha = Math.acos(Math.min(1, Math.max(-1, cosA))) / DEG;
  const a1 = base + bend * alpha;
  const joint = add(root, a1, l1);
  const a2 = Math.atan2(target[1] - joint[1], target[0] - joint[0]) / DEG;
  return [a1, a2];
}

function limbAngles(root: Vec, spec: LimbSpec, l1: number, l2: number): [number, number] {
  return 'angles' in spec ? [spec.angles[0], spec.angles[1]] : solveTwoBone(root, spec.to, l1, l2, spec.bend);
}

export function resolvePose(spec: PoseSpec): ResolvedPose {
  const shoulder = add(spec.hip, spec.torso, LENGTHS.torso);
  return {
    hip: [spec.hip[0], spec.hip[1]],
    torso: spec.torso,
    arch: spec.arch ?? 0,
    head: spec.head,
    armF: limbAngles(shoulder, spec.armF, LENGTHS.upperArm, LENGTHS.foreArm),
    armB: limbAngles(shoulder, spec.armB, LENGTHS.upperArm, LENGTHS.foreArm),
    legF: limbAngles(spec.hip, spec.legF, LENGTHS.thigh, LENGTHS.shin),
    legB: limbAngles(spec.hip, spec.legB, LENGTHS.thigh, LENGTHS.shin),
  };
}

function lerp(a: number, b: number, t: number): number {
  'worklet';
  return a + (b - a) * t;
}

/** Interpolation d'angle par le plus court chemin. */
export function lerpAngle(a: number, b: number, t: number): number {
  'worklet';
  let delta = ((((b - a) % 360) + 540) % 360) - 180;
  if (delta === -180) delta = 180;
  return a + delta * t;
}

export function interpolatePose(a: ResolvedPose, b: ResolvedPose, t: number): ResolvedPose {
  'worklet';
  const pair = (x: [number, number], y: [number, number]): [number, number] => [
    lerpAngle(x[0], y[0], t),
    lerpAngle(x[1], y[1], t),
  ];
  return {
    hip: [lerp(a.hip[0], b.hip[0], t), lerp(a.hip[1], b.hip[1], t)],
    torso: lerpAngle(a.torso, b.torso, t),
    arch: lerp(a.arch, b.arch, t),
    head: lerpAngle(a.head, b.head, t),
    armF: pair(a.armF, b.armF),
    armB: pair(a.armB, b.armB),
    legF: pair(a.legF, b.legF),
    legB: pair(a.legB, b.legB),
  };
}

export interface Joints {
  hip: [number, number];
  shoulder: [number, number];
  torsoControl: [number, number];
  head: [number, number];
  elbowF: [number, number];
  handF: [number, number];
  elbowB: [number, number];
  handB: [number, number];
  kneeF: [number, number];
  footF: [number, number];
  kneeB: [number, number];
  footB: [number, number];
}

export function computeJoints(p: ResolvedPose): Joints {
  'worklet';
  const shoulder = add(p.hip, p.torso, LENGTHS.torso);
  const mid = add(p.hip, p.torso, LENGTHS.torso / 2);
  // Normale « vers le haut » du tronc : rotation de -90° (repère y vers le bas).
  const control = add(mid, p.torso + 90, p.arch * 2);
  const elbowF = add(shoulder, p.armF[0], LENGTHS.upperArm);
  const elbowB = add(shoulder, p.armB[0], LENGTHS.upperArm);
  const kneeF = add(p.hip, p.legF[0], LENGTHS.thigh);
  const kneeB = add(p.hip, p.legB[0], LENGTHS.thigh);
  return {
    hip: p.hip,
    shoulder,
    torsoControl: control,
    head: add(shoulder, p.head, LENGTHS.neck),
    elbowF,
    handF: add(elbowF, p.armF[1], LENGTHS.foreArm),
    elbowB,
    handB: add(elbowB, p.armB[1], LENGTHS.foreArm),
    kneeF,
    footF: add(kneeF, p.legF[1], LENGTHS.shin),
    kneeB,
    footB: add(kneeB, p.legB[1], LENGTHS.shin),
  };
}

export function torsoPath(j: Joints): string {
  'worklet';
  return `M${j.hip[0].toFixed(2)} ${j.hip[1].toFixed(2)} Q${j.torsoControl[0].toFixed(2)} ${j.torsoControl[1].toFixed(2)} ${j.shoulder[0].toFixed(2)} ${j.shoulder[1].toFixed(2)}`;
}

/** Segments dessinés, dans l'ordre (membres arrière d'abord, plus clairs). */
export const SEGMENTS = [
  { from: 'hip', to: 'kneeB', width: 7, back: true },
  { from: 'kneeB', to: 'footB', width: 6, back: true },
  { from: 'shoulder', to: 'elbowB', width: 5.5, back: true },
  { from: 'elbowB', to: 'handB', width: 4.5, back: true },
  { from: 'hip', to: 'kneeF', width: 7.5, back: false },
  { from: 'kneeF', to: 'footF', width: 6.5, back: false },
  { from: 'shoulder', to: 'elbowF', width: 5.5, back: false },
  { from: 'elbowF', to: 'handF', width: 4.5, back: false },
] as const satisfies readonly { from: keyof Joints; to: keyof Joints; width: number; back: boolean }[];

export const TORSO_WIDTH = 10;

/** Rendu SVG statique (export, aperçus, tests). */
export function poseToSvg(pose: ResolvedPose, colors = { figure: '#2E3A6E', mat: '#D9DBE5' }): string {
  const j = computeJoints(pose);
  const seg = SEGMENTS.map(
    (s) =>
      `<line x1="${j[s.from][0].toFixed(2)}" y1="${j[s.from][1].toFixed(2)}" x2="${j[s.to][0].toFixed(2)}" y2="${j[s.to][1].toFixed(2)}" stroke="${colors.figure}" stroke-opacity="${s.back ? 0.45 : 1}" stroke-width="${s.width}" stroke-linecap="round"/>`,
  );
  const [bk1, bk2, ba1, ba2, ...front] = seg;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">`,
    `<rect x="16" y="${FLOOR_Y}" width="168" height="5" rx="2.5" fill="${colors.mat}"/>`,
    bk1,
    bk2,
    ba1,
    ba2,
    `<path d="${torsoPath(j)}" fill="none" stroke="${colors.figure}" stroke-width="${TORSO_WIDTH}" stroke-linecap="round"/>`,
    `<circle cx="${j.head[0].toFixed(2)}" cy="${j.head[1].toFixed(2)}" r="${HEAD_RADIUS}" fill="${colors.figure}"/>`,
    ...front,
    `</svg>`,
  ].join('');
}
