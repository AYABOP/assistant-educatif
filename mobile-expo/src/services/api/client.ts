import { Platform } from 'react-native';

import { API_CONFIG } from '../../config/api';

const BASE_URL = API_CONFIG.APP_API_BASE_URL;
const DEFAULT_TIMEOUT_MS = API_CONFIG.TIMEOUT_MS;

function getLocalHint(): string {
  if (BASE_URL.includes('127.0.0.1') || BASE_URL.includes('localhost')) {
    if (Platform.OS === 'android') {
      return 'Configurez EXPO_PUBLIC_API_BASE_URL avec http://10.0.2.2:8000/api/v1 sur emulateur Android, ou avec l IP locale de votre ordinateur sur telephone.';
    }

    if (Platform.OS === 'ios') {
      return 'Verifiez que le backend FastAPI tourne bien sur votre ordinateur.';
    }

    return 'Verifiez que le backend FastAPI est demarre et que l URL API est correcte.';
  }

  return 'Verifiez la connexion au backend et reessayez.';
}

export class ApiError extends Error {
  status: number;
  detail?: unknown;

  constructor(message: string, status: number, detail?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

interface RequestOptions extends RequestInit {
  token?: string | null;
  timeoutMs?: number;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { token, headers, timeoutMs = DEFAULT_TIMEOUT_MS, ...restOptions } = options;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(headers as Record<string, string> | undefined),
  };

  const isFormData = restOptions.body instanceof FormData;
  if (!isFormData && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...restOptions,
      headers: requestHeaders,
      signal: controller.signal,
    });

    const text = await response.text();
    let payload: unknown = null;

    if (text) {
      try {
        payload = JSON.parse(text) as unknown;
      } catch {
        payload = text;
      }
    }

    if (!response.ok) {
      const errorPayload =
        payload && typeof payload === 'object'
          ? (payload as { message?: string; detail?: unknown })
          : null;
      const detailMessage =
        typeof errorPayload?.detail === 'string'
          ? errorPayload.detail
          : typeof payload === 'string'
            ? payload
            : undefined;
      throw new ApiError(
        errorPayload?.message ?? detailMessage ?? 'We could not complete your request.',
        response.status,
        errorPayload?.detail ?? payload,
      );
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'Le traitement prend plus de temps que prevu. Vous pouvez patienter encore un instant puis reessayer si besoin.',
        408,
      );
    }

    throw new ApiError(`Impossible de terminer la requete maintenant. ${getLocalHint()}`, 0);
  } finally {
    clearTimeout(timeout);
  }
}

export { BASE_URL };
