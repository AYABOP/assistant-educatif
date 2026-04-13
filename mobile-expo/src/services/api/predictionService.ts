import { Platform } from 'react-native';

import { API_CONFIG } from '../../config/api';
import type {
  ApiErrorResponse,
  PredictionRequestPayload,
  PredictionResponse,
} from '../../types/prediction';
import { ApiError } from './client';

function getLocalHint(): string {
  if (
    API_CONFIG.ML_API_BASE_URL.includes('127.0.0.1') ||
    API_CONFIG.ML_API_BASE_URL.includes('localhost')
  ) {
    if (Platform.OS === 'android') {
      return 'Please try again from the device recommended for your current setup.';
    }

    if (Platform.OS === 'ios') {
      return 'Please try again in a moment.';
    }

    return 'Please check your connection and try again.';
  }

  return 'Please check your connection and try again.';
}

function validatePredictionResponse(payload: unknown): PredictionResponse {
  if (!payload || typeof payload !== 'object') {
    throw new ApiError('The result could not be displayed correctly.', 500);
  }

  const candidate = payload as PredictionResponse;

  if (!candidate.predicted_level || typeof candidate.predicted_level !== 'string') {
    throw new ApiError('The result is incomplete. Please try again.', 500);
  }

  return candidate;
}

export async function predictStudentLevel(
  payload: PredictionRequestPayload,
  timeoutMs = API_CONFIG.TIMEOUT_MS,
): Promise<PredictionResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(
      `${API_CONFIG.ML_API_BASE_URL}${API_CONFIG.ROUTES.predictLevel}`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      },
    );

    const text = await response.text();
    let parsed: unknown = null;

    if (text) {
      try {
        parsed = JSON.parse(text) as unknown;
      } catch {
        parsed = text;
      }
    }

    if (!response.ok) {
      const errorPayload =
        parsed && typeof parsed === 'object'
          ? (parsed as ApiErrorResponse)
          : null;

      throw new ApiError(
        errorPayload?.message ?? 'We could not complete the estimate right now.',
        response.status,
        errorPayload?.detail ?? parsed,
      );
    }

    return validatePredictionResponse(parsed);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(
        'This estimate is taking a little longer than expected. Please try again in a moment.',
        408,
      );
    }

    throw new ApiError(`We couldn’t complete your request right now. ${getLocalHint()}`, 0);
  } finally {
    clearTimeout(timeout);
  }
}
