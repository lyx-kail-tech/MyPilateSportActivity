import {
  LENGTHS,
  computeJoints,
  interpolatePose,
  lerpAngle,
  resolvePose,
  solveTwoBone,
  type Vec,
} from '@/content/figure/geometry';
import { POSES, POSE_IDS } from '@/content/figure/poses';

const dist = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1]);

describe('géométrie de la silhouette', () => {
  it('la cinématique inverse atteint une cible accessible', () => {
    const [a1, a2] = solveTwoBone([0, 0], [30, 10], 27, 26, -1);
    const knee: Vec = [27 * Math.cos((a1 * Math.PI) / 180), 27 * Math.sin((a1 * Math.PI) / 180)];
    const foot: Vec = [knee[0] + 26 * Math.cos((a2 * Math.PI) / 180), knee[1] + 26 * Math.sin((a2 * Math.PI) / 180)];
    expect(dist(foot, [30, 10])).toBeLessThan(0.01);
  });

  it('interpole les angles par le plus court chemin', () => {
    expect(lerpAngle(350, 10, 0.5)).toBeCloseTo(360);
    expect(lerpAngle(10, 350, 0.5)).toBeCloseTo(0);
  });

  it.each(POSE_IDS)('pose %s : longueurs constantes et dans le cadre', (id) => {
    const j = computeJoints(resolvePose(POSES[id]));
    expect(dist(j.hip, j.shoulder)).toBeCloseTo(LENGTHS.torso);
    expect(dist(j.hip, j.kneeF)).toBeCloseTo(LENGTHS.thigh);
    expect(dist(j.kneeF, j.footF)).toBeCloseTo(LENGTHS.shin);
    expect(dist(j.shoulder, j.elbowB)).toBeCloseTo(LENGTHS.upperArm);
    for (const p of Object.values(j)) {
      expect(p[0]).toBeGreaterThanOrEqual(0);
      expect(p[0]).toBeLessThanOrEqual(200);
      expect(p[1]).toBeGreaterThanOrEqual(0);
      expect(p[1]).toBeLessThanOrEqual(110); // au plus quelques unités sous le tapis
    }
  });

  it('garde les longueurs pendant une transition', () => {
    const mid = computeJoints(interpolatePose(resolvePose(POSES['supine-hook']), resolvePose(POSES.bridge), 0.5));
    expect(dist(mid.hip, mid.kneeF)).toBeCloseTo(LENGTHS.thigh);
    expect(dist(mid.elbowF, mid.handF)).toBeCloseTo(LENGTHS.foreArm);
  });
});
