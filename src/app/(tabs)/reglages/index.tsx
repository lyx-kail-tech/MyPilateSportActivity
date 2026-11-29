import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { getVersions } from '@/core/version';
import { LEVEL_LABELS } from '@/features/profile/profile';
import { useProfile } from '@/features/profile/profile-context';
import { AppText, Button, Card, RowLink, Screen } from '@/ui/components';

export default function Reglages() {
  const { profile, wipe } = useProfile();
  const [busy, setBusy] = useState(false);
  const { appVersion } = getVersions();

  const confirmWipe = () =>
    Alert.alert(
      'Effacer toutes mes données ?',
      'Votre profil sera remis à zéro sur ce téléphone. Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Effacer',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await wipe();
            } catch {
              Alert.alert('Erreur', "L'effacement n'a pas abouti. Réessayez.");
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );

  return (
    <Screen>
      <RowLink
        title="Mon profil"
        subtitle={`${LEVEL_LABELS[profile.level]} · objectif ${profile.stepGoal.toLocaleString('fr-FR')} pas`}
        onPress={() => router.push('/reglages/profil')}
      />
      <RowLink title="À propos" subtitle={`Version ${appVersion}`} onPress={() => router.push('/reglages/a-propos')} />
      <Card>
        <AppText variant="label">Mes données</AppText>
        <AppText muted variant="caption">
          Stockées uniquement sur ce téléphone, dans une base chiffrée. Aucune copie n'est envoyée ailleurs.
        </AppText>
        <Button label="Effacer toutes mes données" kind="danger" onPress={confirmWipe} disabled={busy} />
      </Card>
    </Screen>
  );
}
