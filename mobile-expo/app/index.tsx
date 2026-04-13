import { Redirect } from 'expo-router';

import { useAuthContext } from '../src/hooks/useAuth';

export default function IndexPage() {
  const { token } = useAuthContext();
  return <Redirect href={token ? '/(protected)/(tabs)/home' : ('/(auth)/welcome' as never)} />;
}
