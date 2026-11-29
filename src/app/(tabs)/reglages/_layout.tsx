import { Stack } from 'expo-router';

export default function ReglagesLayout() {
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="index" options={{ title: 'Réglages' }} />
      <Stack.Screen name="profil" options={{ title: 'Mon profil' }} />
      <Stack.Screen name="a-propos" options={{ title: 'À propos' }} />
    </Stack>
  );
}
