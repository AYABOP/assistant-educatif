export interface QcmChoice {
  key: 'A' | 'B' | 'C' | 'D' | string;
  text: string;
}

export interface QcmQuestion {
  question_id: number;
  question: string;
  choices: QcmChoice[];
  difficulty: string;
  category: string;
}

export interface QcmQuizResponse {
  success: boolean;
  message: string;
  data: QcmQuestion[];
}

export interface QcmAnswerSubmission {
  question_id: number;
  selected_answer: string;
}

export interface QcmEvaluationPayload {
  answers: QcmAnswerSubmission[];
  total_time: number;
}

export interface QcmEvaluationFeatures {
  score: number;
  total_questions: number;
  score_percentage: number;
  correct_answers: number;
  average_time_per_question: number;
  weighted_score_percentage: number;
  hard_questions_correct: number;
}

export interface QcmEvaluationResponse {
  predicted_level: 'recall' | 'understanding' | 'application' | 'analysis' | string;
  confidence: number;
  score_label: string;
  feedback: string;
  strengths: string[];
  focus_points: string[];
  features: QcmEvaluationFeatures;
}
