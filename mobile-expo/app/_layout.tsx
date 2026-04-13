import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { Screen } from '../src/components/ui/Screen';
import { StateView } from '../src/components/ui/StateView';
import { AppDataProvider } from '../src/context/AppDataContext';
import { AuthProvider } from '../src/context/AuthContext';
import { UiPreferencesProvider } from '../src/context/UiPreferencesContext';
import { useAuthContext } from '../src/hooks/useAuth';

function GuardedNavigation() {
  const { token, isBootstrapping } = useAuthContext();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isBootstrapping) return;

    const inAuthGroup = segments[0] === '(auth)';
    if (!token && !inAuthGroup) {
      router.replace('/(auth)/welcome' as never);
      return;
    }

    if (token && inAuthGroup) {
      router.replace('/(protected)/(tabs)/home');
    }
  }, [token, isBootstrapping, segments, router]);

  if (isBootstrapping) {
    return (
      <Screen>
        <StateView type="loading" message="Preparing your student workspace..." />
      </Screen>
    );
  }

  return (
    <Stack screenOptions={{ headerShadowVisible: false }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(protected)" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <UiPreferencesProvider>
      <AuthProvider>
        <AppDataProvider>
          <GuardedNavigation />
        </AppDataProvider>
      </AuthProvider>
    </UiPreferencesProvider>
  );
}
