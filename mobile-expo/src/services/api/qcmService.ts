import type {
  QcmEvaluationPayload,
  QcmEvaluationResponse,
  QcmQuizResponse,
} from '../../types';
import { apiRequest } from './client';

export const qcmService = {
  getQuiz(token: string, count = 10) {
    return apiRequest<QcmQuizResponse>(`/qcm/quiz?count=${count}`, { token });
  },
  evaluateQuiz(payload: QcmEvaluationPayload, token: string) {
    return apiRequest<QcmEvaluationResponse>('/qcm/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
      timeoutMs: 120000,
    });
  },
};
