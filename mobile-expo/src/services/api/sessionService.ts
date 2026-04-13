import type {
  SessionDetailsResponse,
  SessionsListResponse,
  SessionUpdatePayload,
} from '../../types';
import { apiRequest } from './client';

export const sessionService = {
  list(token: string) {
    return apiRequest<SessionsListResponse>('/sessions', {
      method: 'GET',
      token,
    });
  },
  getDetails(sessionId: number, token: string) {
    return apiRequest<SessionDetailsResponse>(`/sessions/${sessionId}`, {
      method: 'GET',
      token,
    });
  },
  update(sessionId: number, token: string, payload: SessionUpdatePayload) {
    return apiRequest<SessionDetailsResponse>(`/sessions/${sessionId}`, {
      method: 'PUT',
      token,
      body: JSON.stringify(payload),
    });
  },
  async delete(sessionId: number, token: string) {
    return apiRequest<{ success: boolean; message: string }>(`/sessions/${sessionId}`, {
      method: 'DELETE',
      token,
    });
  },
};
