import { PRINCIPLES } from '@/content/catalog';
import { AppText, Card, Screen } from '@/ui/components';

export default function Principes() {
  return (
    <Screen>
      <AppText muted>
        Ces six principes guident chaque exercice. Ils comptent plus que le nombre de répétitions.
      </AppText>
      {PRINCIPLES.map((p, i) => (
        <Card key={p.id}>
          <AppText variant="heading">
            {i + 1}. {p.name}
          </AppText>
          <AppText>{p.summary}</AppText>
          <AppText muted>{p.detail}</AppText>
        </Card>
      ))}
    </Screen>
  );
}
