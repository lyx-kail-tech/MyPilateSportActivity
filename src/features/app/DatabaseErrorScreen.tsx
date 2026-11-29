import { useState } from 'react';
import { Alert } from 'react-native';

import { AppText, Button, Card, Screen } from '@/ui/components';

/**
 * Écran affiché si la base chiffrée ne s'ouvre pas (clé perdue, fichier abîmé, build sans
 * chiffrement). Le détail technique n'est pas affiché pour ne rien divulguer.
 */
export function DatabaseErrorScreen({
  error,
  onRetry,
  onReset,
}: {
  error: Error;
  onRetry: () => void;
  onReset: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const encryption = error.name === 'EncryptionUnavailableError';

  const confirmReset = () =>
    Alert.alert(
      'Réinitialiser Axis ?',
      'Toutes les données enregistrées sur ce téléphone seront effacées. Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Tout effacer',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await onReset();
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );

  return (
    <Screen>
      <AppText variant="title">Données inaccessibles</AppText>
      <Card>
        <AppText>
          {encryption
            ? "Cette version de l'application ne sait pas chiffrer les données. Par sécurité, elle ne les enregistre pas."
            : "Axis n'arrive pas à ouvrir ses données chiffrées sur ce téléphone."}
        </AppText>
        <AppText muted variant="caption">
          Réessayez. Si le problème persiste, vous pouvez réinitialiser l'application.
        </AppText>
      </Card>
      <Button label="Réessayer" onPress={onRetry} disabled={busy} />
      {!encryption && <Button label="Réinitialiser les données" kind="danger" onPress={confirmReset} disabled={busy} />}
    </Screen>
  );
}
