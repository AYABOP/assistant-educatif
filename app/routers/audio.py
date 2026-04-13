from fastapi import APIRouter, Depends, File, Form, Request, UploadFile, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.dependencies import get_current_user
from app.schemas.audio import AudioProcessData, AudioProcessResponse, AudioUploadResponse, AudioFileRead
from app.schemas.session import ProcessingSessionRead
from app.services.audio_service import AudioService
from app.services.processing_service import ProcessingService

router = APIRouter()
audio_service = AudioService()


def get_processing_service(request: Request) -> ProcessingService:
    return request.app.state.processing_service


def _summary_text(result) -> str | None:
    return result.detailed_summary or result.short_summary


@router.post("/upload", response_model=AudioUploadResponse, status_code=status.HTTP_201_CREATED)
def upload_audio(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AudioUploadResponse:
    audio_file, processing_session = audio_service.upload_audio(db, current_user, file)
    return AudioUploadResponse(
        detail="Audio file uploaded successfully.",
        audio_file=AudioFileRead.model_validate(audio_file),
        processing_session=ProcessingSessionRead.model_validate(processing_session),
    )


@router.post("/process", response_model=AudioProcessResponse, status_code=status.HTTP_201_CREATED)
def process_audio(
    request: Request,
    file: UploadFile = File(...),
    target_language: str | None = Form(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    processing_service: ProcessingService = Depends(get_processing_service),
) -> AudioProcessResponse:
    audio_file, processing_session = audio_service.upload_audio(db, current_user, file)
    _, session, result = processing_service.process_complete_workflow(
        db=db,
        user=current_user,
        session_id=processing_session.id,
        target_language=target_language,
    )

    return AudioProcessResponse(
        message="Audio processed successfully.",
        data=AudioProcessData(
            session_id=session.id,
            file_name=audio_file.original_filename,
            status=session.status,
            transcription=result.transcription_text,
            summary=_summary_text(result),
            short_summary=result.short_summary,
            detailed_summary=result.detailed_summary,
            translation=result.translated_text,
            target_language=result.target_language,
        ),
    )
