import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';

import { EXERCISES, filterExercises } from '@/content/catalog';
import { ZONES, ZONE_LABELS, type Zone } from '@/content/schema';
import { ExerciseCard } from '@/features/pilates/ExerciseCard';
import { LEVELS, LEVEL_LABELS, type Level } from '@/features/profile/profile';
import { AppText, Chip, RowLink, Screen } from '@/ui/components';
import { Radius, Spacing, usePalette } from '@/ui/theme';

function ChipRow<T extends string>({
  values,
  labels,
  selected,
  onSelect,
}: {
  values: readonly T[];
  labels: Record<T, string>;
  selected: T | null;
  onSelect: (v: T | null) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.sm }}>
      <Chip label="Tous" selected={selected === null} onPress={() => onSelect(null)} />
      {values.map((v) => (
        <Chip key={v} label={labels[v]} selected={selected === v} onPress={() => onSelect(selected === v ? null : v)} />
      ))}
    </ScrollView>
  );
}

export default function Bibliotheque() {
  const p = usePalette();
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<Level | null>(null);
  const [zone, setZone] = useState<Zone | null>(null);
  const list = useMemo(() => filterExercises(EXERCISES, { query, level, zone }), [query, level, zone]);

  return (
    <Screen>
      <RowLink
        title="Les 6 principes du Pilates"
        subtitle="Respiration, centrage, contrôle…"
        onPress={() => router.push('/pilates/principes')}
      />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Rechercher un exercice"
        placeholderTextColor={p.textSecondary}
        maxLength={50}
        autoCorrect={false}
        accessibilityLabel="Rechercher un exercice"
        style={{
          backgroundColor: p.surface,
          color: p.text,
          borderRadius: Radius.md,
          borderWidth: 1,
          borderColor: p.border,
          paddingHorizontal: Spacing.md,
          paddingVertical: 12,
          fontSize: 16,
        }}
      />
      <ChipRow values={LEVELS} labels={LEVEL_LABELS} selected={level} onSelect={setLevel} />
      <ChipRow values={ZONES} labels={ZONE_LABELS} selected={zone} onSelect={setZone} />
      <AppText variant="caption" muted>
        {list.length} exercice{list.length > 1 ? 's' : ''}
      </AppText>
      <View style={{ gap: Spacing.md }}>
        {list.map((e) => (
          <ExerciseCard key={e.id} exercise={e} />
        ))}
        {list.length === 0 && <AppText muted>Aucun exercice ne correspond à ces filtres.</AppText>}
      </View>
    </Screen>
  );
}
