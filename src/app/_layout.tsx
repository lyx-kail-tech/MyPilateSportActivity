import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View, useColorScheme } from 'react-native';

import { DATABASE_NAME, openSecureDatabase, resetDatabase } from '@/core/db/database';
import { DatabaseErrorScreen } from '@/features/app/DatabaseErrorScreen';
import { ProfileProvider, useProfile } from '@/features/profile/profile-context';
import { Palettes } from '@/ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator />
    </View>
  );
}

function AppStack() {
  const { profile, loaded } = useProfile();
  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);
  if (!loaded) return <Loading />;
  const accepted = profile.disclaimerAcceptedAt !== null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={accepted}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!accepted}>
        <Stack.Screen name="bienvenue" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const palette = scheme === 'dark' ? Palettes.dark : Palettes.light;
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.primary,
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
    },
  };
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);
  // SQLiteProvider appelle onError pendant son rendu : on reporte la mise à jour d'état.
  const handleDbError = useCallback((e: Error) => {
    queueMicrotask(() => setError((prev) => prev ?? e));
  }, []);

  useEffect(() => {
    if (error) SplashScreen.hideAsync().catch(() => {});
  }, [error]);

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {error ? (
        <DatabaseErrorScreen
          error={error}
          onRetry={() => {
            setError(null);
            setAttempt((a) => a + 1);
          }}
          onReset={async () => {
            await resetDatabase();
            setError(null);
            setAttempt((a) => a + 1);
          }}
        />
      ) : (
        <SQLiteProvider key={attempt} databaseName={DATABASE_NAME} onInit={openSecureDatabase} onError={handleDbError}>
          <ProfileProvider>
            <AppStack />
          </ProfileProvider>
        </SQLiteProvider>
      )}
    </ThemeProvider>
  );
}
