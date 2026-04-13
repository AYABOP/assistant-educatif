from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.processing_result import ProcessingResult
from app.models.processing_session import ProcessingSession
from app.models.user import User
from app.routers.dependencies import get_current_user
from app.schemas.processing import (
    ProcessingRunRequest,
    ProcessingStatusData,
    ProcessingStatusResponse,
    SummarizationResponse,
    TranscriptionResponse,
    TranslationRequest,
    TranslationResponse,
)
from app.services.processing_service import ProcessingService

router = APIRouter()


def get_processing_service(request: Request) -> ProcessingService:
    return request.app.state.processing_service


def _summary_text(result: ProcessingResult) -> str | None:
    return result.detailed_summary or result.short_summary


def _build_data(session: ProcessingSession, result: ProcessingResult) -> ProcessingStatusData:
    return ProcessingStatusData(
        session_id=session.id,
        status=session.status,
        transcription=result.transcription_text,
        summary=_summary_text(result),
        short_summary=result.short_summary,
        detailed_summary=result.detailed_summary,
        translated_text=result.translated_text,
        target_language=result.target_language,
    )


@router.post('/{session_id}/run', response_model=ProcessingStatusResponse)
def run_processing(
    session_id: int,
    payload: ProcessingRunRequest | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    processing_service: ProcessingService = Depends(get_processing_service),
) -> ProcessingStatusResponse:
    _, session, result = processing_service.transcribe_audio(
        db=db,
        user=current_user,
        session_id=session_id,
    )
    _, session, result = processing_service.generate_summaries(
        db=db,
        user=current_user,
        session_id=session_id,
    )

    message = 'Processing completed successfully.'
    target_language = (payload.target_language if payload else None) or None
    if target_language and target_language.strip().lower() != "fr":
        try:
            _, session, result = processing_service.translate_result(
                db=db,
                user=current_user,
                session_id=session_id,
                payload=TranslationRequest(target_language=target_language),
            )
        except HTTPException as exc:
            detail = getattr(exc, "detail", None)
            detail_text = detail if isinstance(detail, str) else "Translation could not be completed."
            message = f"{detail_text} The transcription and summaries are already available."

    return ProcessingStatusResponse(
        message=message,
        data=_build_data(session, result),
    )


@router.post('/{session_id}/transcribe', response_model=TranscriptionResponse)
def transcribe_audio(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    processing_service: ProcessingService = Depends(get_processing_service),
) -> TranscriptionResponse:
    _, session, result = processing_service.transcribe_audio(
        db=db,
        user=current_user,
        session_id=session_id,
    )
    return TranscriptionResponse(
        message='Transcription completed successfully.',
        data=_build_data(session, result),
    )


@router.post('/{session_id}/summarize', response_model=SummarizationResponse)
def summarize_audio(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    processing_service: ProcessingService = Depends(get_processing_service),
) -> SummarizationResponse:
    _, session, result = processing_service.generate_summaries(
        db=db,
        user=current_user,
        session_id=session_id,
    )
    return SummarizationResponse(
        message='Summaries generated successfully.',
        data=_build_data(session, result),
    )


@router.post('/{session_id}/translate', response_model=TranslationResponse)
def translate_audio(
    session_id: int,
    payload: TranslationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    processing_service: ProcessingService = Depends(get_processing_service),
) -> TranslationResponse:
    _, session, result = processing_service.translate_result(
        db=db,
        user=current_user,
        session_id=session_id,
        payload=payload,
    )
    return TranslationResponse(
        message='Translation completed successfully.',
        data=_build_data(session, result),
    )
