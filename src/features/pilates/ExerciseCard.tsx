import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { getResolvedPoses } from '@/content/catalog';
import { ZONE_LABELS, type Exercise } from '@/content/schema';
import { LEVEL_LABELS } from '@/features/profile/profile';
import { AppText, Tag } from '@/ui/components';
import { Radius, Spacing, usePalette } from '@/ui/theme';

import { ExerciseFigure } from './ExerciseFigure';

export function ExerciseCard({ exercise, animated = false }: { exercise: Exercise; animated?: boolean }) {
  const p = usePalette();
  const frames = getResolvedPoses(exercise);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${exercise.name}, niveau ${LEVEL_LABELS[exercise.level]}`}
      onPress={() => router.push({ pathname: '/pilates/[id]', params: { id: exercise.id } })}
      style={({ pressed }) => ({
        backgroundColor: pressed ? p.surfaceMuted : p.surface,
        borderRadius: Radius.md,
        borderWidth: 1,
        borderColor: p.border,
        overflow: 'hidden',
      })}>
      <View style={{ backgroundColor: p.surfaceMuted }}>
        <ExerciseFigure
          frames={frames}
          still={animated ? undefined : frames.length - 1}
          frameMs={exercise.frameMs}
          height={animated ? 150 : 110}
          label={`Illustration : ${exercise.name}`}
        />
      </View>
      <View style={{ padding: Spacing.md, gap: Spacing.xs }}>
        <AppText variant="label">{exercise.name}</AppText>
        <AppText variant="caption" muted numberOfLines={2}>
          {exercise.summary}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginTop: Spacing.xs }}>
          <Tag label={LEVEL_LABELS[exercise.level]} />
          {exercise.zones.map((z) => (
            <Tag key={z} label={ZONE_LABELS[z]} />
          ))}
        </View>
      </View>
    </Pressable>
  );
}
