import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { TAGLINE } from '@/core/brand';
import { useProfile } from '@/features/profile/profile-context';
import { AppText, Button, Card, Screen } from '@/ui/components';
import { Brand, usePalette } from '@/ui/theme';

/** Premier lancement : présentation et précautions à accepter avant d'utiliser l'app. */
export default function Bienvenue() {
  const p = usePalette();
  const { profile, update } = useProfile();
  const [busy, setBusy] = useState(false);

  const accept = async () => {
    setBusy(true);
    try {
      await update({ ...profile, disclaimerAcceptedAt: new Date().toISOString() });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ alignItems: 'center', paddingTop: 32 }}>
        <Svg width={96} height={96} viewBox="0 0 140 140" accessibilityLabel="Logo Axis">
          <Path
            d="M0 32a32 32 0 0 1 32-32h76a32 32 0 0 1 32 32v76a32 32 0 0 1-32 32H32A32 32 0 0 1 0 108Z"
            fill={Brand.navy}
          />
          <Circle cx={70} cy={24} r={9} fill={Brand.gold} />
          <Path
            d="M30 120 L70 42 L110 120"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={11}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M46 90 L94 90" stroke={Brand.gold} strokeWidth={8} strokeLinecap="round" />
        </Svg>
        <AppText variant="title" style={{ marginTop: 12 }}>
          Bienvenue dans Axis
        </AppText>
        <AppText variant="label" style={{ color: p.primary, fontStyle: 'italic', marginBottom: 4 }}>
          {TAGLINE}
        </AppText>
        <AppText muted style={{ textAlign: 'center' }}>
          Pilates au tapis et suivi de vos pas, sans compte et sans publicité.
        </AppText>
      </View>

      <Card>
        <AppText variant="label">Vos données restent sur ce téléphone</AppText>
        <AppText muted>
          Rien n'est envoyé sur Internet. Les données sont chiffrées et vous pouvez les effacer à tout moment depuis les
          Réglages.
        </AppText>
      </Card>

      <Card>
        <AppText variant="label">Précautions</AppText>
        <AppText muted>
          Axis propose des exercices généraux et ne remplace pas l'avis d'un professionnel de santé. Demandez conseil à
          votre médecin avant de commencer si vous êtes enceinte, si vous avez des douleurs, une pathologie du dos, une
          opération récente ou un problème cardiaque.
        </AppText>
        <AppText muted>Arrêtez immédiatement un exercice qui provoque une douleur.</AppText>
      </Card>

      <Button label="J'ai compris, commencer" onPress={accept} disabled={busy} />
    </Screen>
  );
}
