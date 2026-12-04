import { TAGLINE } from '@/core/brand';
import { getVersions } from '@/core/version';
import { AppText, Card, Screen } from '@/ui/components';

export default function APropos() {
  const v = getVersions();
  return (
    <Screen>
      <Card>
        <AppText variant="heading">Axis</AppText>
        <AppText muted style={{ fontStyle: 'italic' }}>
          {TAGLINE}
        </AppText>
        <AppText>Pilates au tapis et suivi d'activité.</AppText>
        <AppText muted>Version {v.appVersion}</AppText>
        <AppText muted variant="caption">
          Format du contenu {v.contentFormat} · schéma de données {v.dbSchema}
        </AppText>
      </Card>
      <Card>
        <AppText variant="label">Confidentialité</AppText>
        <AppText muted>
          Axis fonctionne sans compte et sans serveur. Les données saisies restent sur ce téléphone, dans une base
          chiffrée (SQLCipher) dont la clé est protégée par le système. L'application ne contient ni publicité ni outil
          de mesure d'audience. Vous pouvez tout effacer depuis les Réglages.
        </AppText>
      </Card>
      <Card>
        <AppText variant="label">Avertissement</AppText>
        <AppText muted>
          Les exercices proposés sont généraux et ne remplacent pas l'avis d'un professionnel de santé.
        </AppText>
      </Card>
      <AppText muted variant="caption">
        Illustrations et textes originaux créés pour Axis.
      </AppText>
    </Screen>
  );
}
