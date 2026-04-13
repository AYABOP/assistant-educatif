import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_APP_API_BASE_URL = 'http://127.0.0.1:8000/api/v1';
const DEFAULT_ML_API_BASE_URL = 'http://127.0.0.1:8000';

function extractExpoHost(): string | null {
  const candidates = [
    Constants.expoConfig?.hostUri,
    (Constants as { manifest2?: { extra?: { expoClient?: { hostUri?: string } } } }).manifest2?.extra
      ?.expoClient?.hostUri,
    (Constants as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const host = candidate.split(':')[0]?.trim();
    if (host) {
      return host === 'localhost' && Platform.OS === 'android' ? '10.0.2.2' : host;
    }
  }

  return Platform.OS === 'android' ? '10.0.2.2' : null;
}

function resolveDefaultAppApiBaseUrl(): string {
  const inferredHost = extractExpoHost();
  if (inferredHost) {
    return `http://${inferredHost}:8000/api/v1`;
  }

  return DEFAULT_APP_API_BASE_URL;
}

function stripApiVersionSuffix(url: string): string {
  return url.replace(/\/api\/v\d+\/?$/i, '');
}

const resolvedAppApiBaseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? resolveDefaultAppApiBaseUrl();

const strippedAppApiBaseUrl = stripApiVersionSuffix(resolvedAppApiBaseUrl);

const resolvedMlApiBaseUrl =
  process.env.EXPO_PUBLIC_ML_API_BASE_URL ??
  strippedAppApiBaseUrl ??
  DEFAULT_ML_API_BASE_URL;

export const API_CONFIG = {
  APP_API_BASE_URL: resolvedAppApiBaseUrl,
  ML_API_BASE_URL: resolvedMlApiBaseUrl,
  TIMEOUT_MS: 60000,
  ROUTES: {
    predictLevel: '/predict-level',
  },
} as const;
