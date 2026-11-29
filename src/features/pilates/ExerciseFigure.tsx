import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import {
  FLOOR_Y,
  HEAD_RADIUS,
  SEGMENTS,
  TORSO_WIDTH,
  computeJoints,
  interpolatePose,
  torsoPath,
  type Joints,
  type ResolvedPose,
} from '@/content/figure/geometry';
import { usePalette } from '@/ui/theme';

const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Pose courante pour une progression p dans [0, n[ (boucle A → B → … → A). */
function jointsAt(frames: ResolvedPose[], p: number): Joints {
  'worklet';
  const n = frames.length;
  const i = Math.floor(p) % n;
  const t = p - Math.floor(p);
  // Ease in-out : pause naturelle sur chaque position.
  const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  return computeJoints(interpolatePose(frames[i], frames[(i + 1) % n], eased));
}

type JointKey = keyof Joints;

function Segment({
  frames,
  progress,
  from,
  to,
  width,
  color,
  opacity,
}: {
  frames: ResolvedPose[];
  progress: SharedValue<number>;
  from: JointKey;
  to: JointKey;
  width: number;
  color: string;
  opacity: number;
}) {
  const props = useAnimatedProps(() => {
    const j = jointsAt(frames, progress.value);
    return { x1: j[from][0], y1: j[from][1], x2: j[to][0], y2: j[to][1] };
  });
  return (
    <AnimatedLine
      animatedProps={props}
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

function Figure({ frames, progress, color }: { frames: ResolvedPose[]; progress: SharedValue<number>; color: string }) {
  const torso = useAnimatedProps(() => ({ d: torsoPath(jointsAt(frames, progress.value)) }));
  const head = useAnimatedProps(() => {
    const j = jointsAt(frames, progress.value);
    return { cx: j.head[0], cy: j.head[1] };
  });
  const back = SEGMENTS.filter((s) => s.back);
  const front = SEGMENTS.filter((s) => !s.back);
  return (
    <>
      {back.map((s) => (
        <Segment key={`${s.from}-${s.to}`} frames={frames} progress={progress} color={color} opacity={0.45} {...s} />
      ))}
      <AnimatedPath animatedProps={torso} stroke={color} strokeWidth={TORSO_WIDTH} strokeLinecap="round" fill="none" />
      <AnimatedCircle animatedProps={head} r={HEAD_RADIUS} fill={color} />
      {front.map((s) => (
        <Segment key={`${s.from}-${s.to}`} frames={frames} progress={progress} color={color} opacity={1} {...s} />
      ))}
    </>
  );
}

function Stage({ children, mat, height }: { children: ReactNode; mat: string; height: number }) {
  return (
    <Svg viewBox="0 0 200 120" width="100%" height={height}>
      <Rect x={16} y={FLOOR_Y} width={168} height={5} rx={2.5} fill={mat} />
      {children}
    </Svg>
  );
}

/**
 * Illustration animée d'un exercice. Respecte le réglage « réduire les animations » :
 * les positions sont alors affichées côte à côte, sans mouvement.
 */
export function ExerciseFigure({
  frames,
  frameMs,
  height = 180,
  label,
  still,
}: {
  frames: ResolvedPose[];
  frameMs: number;
  height?: number;
  label: string;
  /** Affiche uniquement la position d'indice donné, sans animation (vignettes de liste). */
  still?: number;
}) {
  const p = usePalette();
  const systemReduceMotion = useReducedMotion();
  const reduceMotion = systemReduceMotion || still !== undefined;
  const progress = useSharedValue(0);
  const n = frames.length;

  useEffect(() => {
    if (reduceMotion) return;
    progress.value = 0;
    progress.value = withRepeat(withTiming(n, { duration: n * frameMs, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(progress);
  }, [n, frameMs, reduceMotion, progress]);

  if (still !== undefined) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={label}>
        <StaticFrame frames={frames} index={still} color={p.figure} mat={p.mat} height={height} />
      </View>
    );
  }

  if (reduceMotion) {
    return (
      <View accessible accessibilityLabel={label} style={{ flexDirection: 'row' }}>
        {frames.map((_, i) => (
          <View key={i} style={{ flex: 1 }}>
            <StaticFrame frames={frames} index={i} color={p.figure} mat={p.mat} height={height / 2} />
          </View>
        ))}
      </View>
    );
  }

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      <Stage mat={p.mat} height={height}>
        <Figure frames={frames} progress={progress} color={p.figure} />
      </Stage>
    </View>
  );
}

function StaticFrame({
  frames,
  index,
  color,
  mat,
  height,
}: {
  frames: ResolvedPose[];
  index: number;
  color: string;
  mat: string;
  height: number;
}) {
  const progress = useSharedValue(index);
  return (
    <Stage mat={mat} height={height}>
      <Figure frames={frames} progress={progress} color={color} />
    </Stage>
  );
}
