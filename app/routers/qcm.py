from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query, Request

from app.routers.dependencies import get_current_user
from app.schemas.qcm import (
    QcmEvaluationRequest,
    QcmEvaluationResponse,
    QcmQuestion,
    QcmQuizResponse,
)
from app.services.qcm_service import QcmService


router = APIRouter()


def get_qcm_service(request: Request) -> QcmService:
    service = getattr(request.app.state, "qcm_service", None)
    if service is None:
        raise HTTPException(status_code=500, detail="QCM service is not available.")
    return service


@router.get("/quiz", response_model=QcmQuizResponse)
def get_quiz(
    count: int = Query(10, ge=5, le=20),
    _: object = Depends(get_current_user),
    service: QcmService = Depends(get_qcm_service),
) -> QcmQuizResponse:
    questions = service.get_quiz(count=count)
    payload = [
        QcmQuestion(
            question_id=question.question_id,
            question=question.question,
            choices=[
                {"key": "A", "text": question.choice_a},
                {"key": "B", "text": question.choice_b},
                {"key": "C", "text": question.choice_c},
                {"key": "D", "text": question.choice_d},
            ],
            difficulty=question.difficulty,
            category=question.category,
        )
        for question in questions
    ]
    return QcmQuizResponse(data=payload)


@router.post("/evaluate", response_model=QcmEvaluationResponse)
def evaluate_quiz(
    payload: QcmEvaluationRequest,
    _: object = Depends(get_current_user),
    service: QcmService = Depends(get_qcm_service),
) -> QcmEvaluationResponse:
    try:
        result = service.evaluate_quiz(
            answers=[answer.model_dump() for answer in payload.answers],
            total_time=payload.total_time,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    return QcmEvaluationResponse(**result)
