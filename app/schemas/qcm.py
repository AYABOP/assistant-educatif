from __future__ import annotations

from pydantic import BaseModel, Field, field_validator


class QcmChoice(BaseModel):
    key: str
    text: str


class QcmQuestion(BaseModel):
    question_id: int
    question: str
    choices: list[QcmChoice]
    difficulty: str
    category: str


class QcmQuizResponse(BaseModel):
    success: bool = True
    message: str = "Quiz loaded successfully."
    data: list[QcmQuestion]


class QcmAnswerSubmission(BaseModel):
    question_id: int
    selected_answer: str = Field(..., min_length=1, max_length=1)

    @field_validator("selected_answer")
    @classmethod
    def validate_selected_answer(cls, value: str) -> str:
        normalized = value.strip().upper()
        if normalized not in {"A", "B", "C", "D"}:
            raise ValueError("selected_answer must be one of A, B, C or D.")
        return normalized


class QcmEvaluationRequest(BaseModel):
    answers: list[QcmAnswerSubmission]
    total_time: float = Field(..., gt=0)

    @field_validator("answers")
    @classmethod
    def validate_answers(cls, value: list[QcmAnswerSubmission]) -> list[QcmAnswerSubmission]:
        if not value:
            raise ValueError("answers must contain at least one answered question.")
        return value


class QcmEvaluationFeatures(BaseModel):
    score: int
    total_questions: int
    score_percentage: float
    correct_answers: int
    average_time_per_question: float
    weighted_score_percentage: float
    hard_questions_correct: int


class QcmEvaluationResponse(BaseModel):
    predicted_level: str
    confidence: float
    score_label: str
    feedback: str
    strengths: list[str]
    focus_points: list[str]
    features: QcmEvaluationFeatures
