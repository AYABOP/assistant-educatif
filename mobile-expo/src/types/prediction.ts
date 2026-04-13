export interface PredictionRequestPayload {
  responses: number[];
  total_time: number;
}

export interface PredictionDerivedFeatures {
  score: number;
  score_percentage: number;
  correct_answers: number;
  average_time_per_question: number;
  temps: number;
}

export interface PredictionResponse {
  predicted_level: 'debutant' | 'intermediaire' | 'avance' | string;
  confidence?: number;
  features?: PredictionDerivedFeatures;
}

export interface ApiErrorResponse {
  message?: string;
  detail?: unknown;
}
