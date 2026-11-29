import { View } from 'react-native';

import { useProfile } from '@/features/profile/profile-context';
import { AppText, Card, Screen } from '@/ui/components';
import { Spacing } from '@/ui/theme';

export default function Activite() {
  const { profile } = useProfile();
  return (
    <Screen>
      <View style={{ paddingTop: Spacing.xl }}>
        <AppText variant="title">Activité</AppText>
      </View>
      <Card>
        <AppText variant="label">Podomètre : version 0.3.0</AppText>
        <AppText muted>
          Vos pas seront lus depuis Health Connect, qui regroupe les données de Google Fit et de votre montre. Aucune
          donnée ne quittera le téléphone.
        </AppText>
      </Card>
      <Card>
        <AppText variant="caption" muted>
          Objectif quotidien actuel
        </AppText>
        <AppText variant="heading">{profile.stepGoal.toLocaleString('fr-FR')} pas</AppText>
        <AppText muted variant="caption">
          Modifiable dans Réglages › Mon profil.
        </AppText>
      </Card>
    </Screen>
  );
}
