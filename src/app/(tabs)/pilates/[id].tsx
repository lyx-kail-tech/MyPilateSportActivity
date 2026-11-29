import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { getExercise, getPrinciple, getResolvedPoses } from '@/content/catalog';
import { GOAL_LABELS, ZONE_LABELS } from '@/content/schema';
import { ExerciseFigure } from '@/features/pilates/ExerciseFigure';
import { LEVEL_LABELS } from '@/features/profile/profile';
import { AppText, Card, Screen, Tag } from '@/ui/components';
import { Radius, Spacing, usePalette } from '@/ui/theme';

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} s`;
  return s === 0 ? `${m} min` : `${m} min ${s} s`;
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <View style={{ gap: Spacing.xs }}>
      {items.map((t, i) => (
        <AppText key={i}>• {t}</AppText>
      ))}
    </View>
  );
}

export default function FicheExercice() {
  const p = usePalette();
  // Paramètre d'URL non fiable : on ne s'en sert que comme clé de recherche dans le catalogue.
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = typeof id === 'string' ? getExercise(id) : undefined;

  if (!exercise) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Introuvable' }} />
        <AppText>Cet exercice n'existe pas.</AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: exercise.name }} />
      <View style={{ backgroundColor: p.surfaceMuted, borderRadius: Radius.lg, overflow: 'hidden' }}>
        <ExerciseFigure
          frames={getResolvedPoses(exercise)}
          frameMs={exercise.frameMs}
          height={220}
          label={`Illustration animée : ${exercise.name}`}
        />
      </View>

      <View style={{ gap: Spacing.xs }}>
        <AppText variant="title">{exercise.name}</AppText>
        <AppText muted variant="caption">
          Nom classique : {exercise.classicName}
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs }}>
          <Tag label={LEVEL_LABELS[exercise.level]} />
          <Tag label={formatDuration(exercise.durationSec)} />
          {exercise.zones.map((z) => (
            <Tag key={z} label={ZONE_LABELS[z]} />
          ))}
          {exercise.goals.map((g) => (
            <Tag key={g} label={GOAL_LABELS[g]} />
          ))}
        </View>
      </View>

      <AppText>{exercise.summary}</AppText>

      <Card>
        <AppText variant="label">Déroulé</AppText>
        {exercise.steps.map((s, i) => (
          <AppText key={i}>
            {i + 1}. {s}
          </AppText>
        ))}
        <AppText muted variant="caption">
          Répétitions : {exercise.repetitions}
        </AppText>
      </Card>

      <Card>
        <AppText variant="label">Respiration</AppText>
        <AppText>{exercise.breathing}</AppText>
      </Card>

      <Card>
        <AppText variant="label">Erreurs fréquentes</AppText>
        <Bullets items={exercise.mistakes} />
      </Card>

      <Card style={{ borderColor: p.accent, borderWidth: 1 }}>
        <AppText variant="label">Précautions</AppText>
        <Bullets items={exercise.precautions} />
        <AppText muted variant="caption">
          Arrêtez en cas de douleur. En cas de doute, demandez l'avis d'un professionnel de santé.
        </AppText>
      </Card>

      <Card>
        <AppText variant="label">Principes travaillés</AppText>
        <Bullets items={exercise.principles.map((id) => getPrinciple(id)?.name ?? id)} />
      </Card>
    </Screen>
  );
}
