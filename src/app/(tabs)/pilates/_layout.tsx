import { Stack } from 'expo-router';

export default function PilatesLayout() {
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="index" options={{ title: 'Pilates' }} />
      <Stack.Screen name="[id]" options={{ title: '' }} />
      <Stack.Screen name="principes" options={{ title: 'Les 6 principes' }} />
    </Stack>
  );
}
