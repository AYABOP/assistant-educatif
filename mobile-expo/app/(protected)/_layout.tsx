import { Stack } from 'expo-router';

export default function ProtectedLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="prediction" />
      <Stack.Screen name="processing" />
      <Stack.Screen name="result" />
      <Stack.Screen name="session/[id]/index" />
      <Stack.Screen name="session/[id]/edit" />
      <Stack.Screen name="index" />
    </Stack>
  );
}
