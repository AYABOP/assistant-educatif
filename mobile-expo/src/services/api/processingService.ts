import type { ProcessingResponse, TranslationPayload } from '../../types';
import { apiRequest } from './client';

export const processingService = {
  run(sessionId: number, token: string, payload?: TranslationPayload) {
    return apiRequest<ProcessingResponse>(`/processing/${sessionId}/run`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload ?? {}),
      timeoutMs: 900000,
    });
  },
  transcribe(sessionId: number, token: string) {
    return apiRequest<ProcessingResponse>(`/processing/${sessionId}/transcribe`, {
      method: 'POST',
      token,
      timeoutMs: 900000,
    });
  },
  summarize(sessionId: number, token: string) {
    return apiRequest<ProcessingResponse>(`/processing/${sessionId}/summarize`, {
      method: 'POST',
      token,
      timeoutMs: 900000,
    });
  },
  translate(sessionId: number, token: string, payload: TranslationPayload) {
    return apiRequest<ProcessingResponse>(`/processing/${sessionId}/translate`, {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
      timeoutMs: 900000,
    });
  },
};
