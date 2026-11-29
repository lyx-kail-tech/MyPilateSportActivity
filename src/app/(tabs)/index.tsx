import { router } from 'expo-router';
import { View } from 'react-native';

import { EXERCISES, PRINCIPLES, pickOfTheDay } from '@/content/catalog';
import { ExerciseCard } from '@/features/pilates/ExerciseCard';
import { LEVELS } from '@/features/profile/profile';
import { useProfile } from '@/features/profile/profile-context';
import { AppText, Card, RowLink, Screen } from '@/ui/components';
import { Spacing } from '@/ui/theme';

export default function Accueil() {
  const { profile } = useProfile();
  const today = new Date();
  const maxLevel = LEVELS.indexOf(profile.level);
  const suitable = EXERCISES.filter((e) => LEVELS.indexOf(e.level) <= maxLevel);
  const exercise = pickOfTheDay(suitable, today);
  const principle = pickOfTheDay(PRINCIPLES, today);

  return (
    <Screen>
      <View style={{ paddingTop: Spacing.xl, gap: Spacing.xs }}>
        <AppText variant="caption" muted>
          {today.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </AppText>
        <AppText variant="title">Bonjour</AppText>
      </View>

      {principle && (
        <Card>
          <AppText variant="caption" muted>
            Principe du jour
          </AppText>
          <AppText variant="heading">{principle.name}</AppText>
          <AppText>{principle.summary}</AppText>
        </Card>
      )}

      {exercise && (
        <View style={{ gap: Spacing.sm }}>
          <AppText variant="heading">Exercice du jour</AppText>
          <ExerciseCard exercise={exercise} animated />
        </View>
      )}

      <RowLink
        title="Bibliothèque d'exercices"
        subtitle={`${EXERCISES.length} exercices au tapis`}
        onPress={() => router.navigate('/pilates')}
      />

      <Card>
        <AppText variant="label">Bientôt dans Axis</AppText>
        <AppText muted variant="caption">
          Séances guidées avec minuteur, podomètre, historique et rappels arrivent dans les prochaines versions.
        </AppText>
      </Card>
    </Screen>
  );
}
