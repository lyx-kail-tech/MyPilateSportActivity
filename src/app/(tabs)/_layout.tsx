import { NativeTabs } from 'expo-router/native-tabs';

import { usePalette } from '@/ui/theme';

export default function TabsLayout() {
  const p = usePalette();
  return (
    <NativeTabs
      backgroundColor={p.surface}
      indicatorColor={p.surfaceMuted}
      labelStyle={{ selected: { color: p.primary } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Accueil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="home" sf="house" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pilates">
        <NativeTabs.Trigger.Label>Pilates</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="self_improvement" sf="figure.pilates" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="activite">
        <NativeTabs.Trigger.Label>Activité</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="directions_walk" sf="figure.walk" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="reglages">
        <NativeTabs.Trigger.Label>Réglages</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="settings" sf="gearshape" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
