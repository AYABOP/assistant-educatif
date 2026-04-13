import type { BackendHealthResponse } from '../../types/health';
import { apiRequest } from './client';

export const healthService = {
  check() {
    return apiRequest<BackendHealthResponse>('/health', {
      method: 'GET',
      timeoutMs: 10000,
    });
  },
};
