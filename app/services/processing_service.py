"""Processing workflow service using pluggable AI providers."""

from __future__ import annotations

from fastapi import HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.audio_file import AudioFile
from app.models.processing_result import ProcessingResult
from app.models.processing_session import ProcessingSession
from app.models.user import User
from app.schemas.processing import TranslationRequest
from app.services.ai_provider import AIProviderError
from app.services.ai_provider_factory import get_ai_provider


class ProcessingService:
    """Coordinate audio processing while keeping routers thin."""

    def __init__(self) -> None:
        self.ai_provider = None

    def _get_ai_provider(self):
        if self.ai_provider is None:
            self.ai_provider = get_ai_provider()
        return self.ai_provider

    def transcribe_audio(
        self,
        *,
        db: Session,
        user: User,
        session_id: int,
    ) -> tuple[AudioFile, ProcessingSession, ProcessingResult]:
        """Generate and persist a transcription for the given session."""
        audio_file, processing_session, result = self._get_bundle(
            db=db,
            user=user,
            session_id=session_id,
        )

        try:
            self._set_status(db, processing_session, "processing")
            transcript = self._get_ai_provider().transcribe_audio(audio_file.file_path)
            result.transcription_text = transcript
            result.audio_file_id = audio_file.id
            result.processing_session_id = processing_session.id
            result.target_language = result.target_language or "en"
            self._set_status(db, processing_session, "transcribed")
            self._commit(db)
            db.refresh(processing_session)
            db.refresh(result)
            return audio_file, processing_session, result
        except AIProviderError as exc:
            self._mark_failed(db, processing_session, exc.message)
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except SQLAlchemyError as exc:
            db.rollback()
            raise HTTPException(status_code=500, detail="Database update failed.") from exc

    def generate_summaries(
        self,
        *,
        db: Session,
        user: User,
        session_id: int,
    ) -> tuple[AudioFile, ProcessingSession, ProcessingResult]:
        """Generate a single revision-friendly summary from an existing transcription."""
        audio_file, processing_session, result = self._get_bundle(
            db=db,
            user=user,
            session_id=session_id,
        )

        if not (result.transcription_text or "").strip():
            raise HTTPException(
                status_code=400,
                detail="Transcription must be generated before summaries.",
            )

        try:
            self._set_status(db, processing_session, "processing")
            ai_provider = self._get_ai_provider()
            result.detailed_summary = ai_provider.generate_detailed_summary(result.transcription_text)
            result.short_summary = None
            self._set_status(db, processing_session, "summarized")
            self._commit(db)
            db.refresh(processing_session)
            db.refresh(result)
            return audio_file, processing_session, result
        except AIProviderError as exc:
            self._mark_failed(db, processing_session, exc.message)
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except SQLAlchemyError as exc:
            db.rollback()
            raise HTTPException(status_code=500, detail="Database update failed.") from exc

    def translate_result(
        self,
        *,
        db: Session,
        user: User,
        session_id: int,
        payload: TranslationRequest,
    ) -> tuple[AudioFile, ProcessingSession, ProcessingResult]:
        """Translate the best available content into the requested target language."""
        audio_file, processing_session, result = self._get_bundle(
            db=db,
            user=user,
            session_id=session_id,
        )

        source_text = (
            result.transcription_text
            or result.detailed_summary
            or result.short_summary
            or ""
        ).strip()
        if not source_text:
            raise HTTPException(
                status_code=400,
                detail="Transcription or summaries must exist before translation.",
            )

        try:
            self._set_status(db, processing_session, "processing")
            result.translated_text = self._get_ai_provider().translate_text(
                source_text,
                payload.target_language,
            )
            result.target_language = payload.target_language
            self._set_status(db, processing_session, "translated")
            self._commit(db)
            db.refresh(processing_session)
            db.refresh(result)
            return audio_file, processing_session, result
        except AIProviderError as exc:
            self._mark_failed(db, processing_session, exc.message)
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except SQLAlchemyError as exc:
            db.rollback()
            raise HTTPException(status_code=500, detail="Database update failed.") from exc

    def process_complete_workflow(
        self,
        *,
        db: Session,
        user: User,
        session_id: int,
        target_language: str | None = None,
    ) -> tuple[AudioFile, ProcessingSession, ProcessingResult]:
        """Run transcription, summaries, and optional translation in sequence."""
        audio_file, processing_session, result = self.transcribe_audio(
            db=db,
            user=user,
            session_id=session_id,
        )
        audio_file, processing_session, result = self.generate_summaries(
            db=db,
            user=user,
            session_id=session_id,
        )
        if target_language:
            audio_file, processing_session, result = self.translate_result(
                db=db,
                user=user,
                session_id=session_id,
                payload=TranslationRequest(target_language=target_language),
            )
        return audio_file, processing_session, result

    def _get_bundle(
        self,
        *,
        db: Session,
        user: User,
        session_id: int,
    ) -> tuple[AudioFile, ProcessingSession, ProcessingResult]:
        processing_session = (
            db.query(ProcessingSession)
            .filter(ProcessingSession.id == session_id)
            .first()
        )
        if not processing_session:
            raise HTTPException(status_code=404, detail="Processing session not found.")

        audio_file = (
            db.query(AudioFile)
            .filter(AudioFile.id == processing_session.audio_file_id)
            .first()
        )
        if not audio_file:
            raise HTTPException(status_code=404, detail="Audio file not found.")

        if getattr(audio_file, "user_id", None) != user.id:
            raise HTTPException(
                status_code=403,
                detail="You are not allowed to access this processing session.",
            )

        result = (
            db.query(ProcessingResult)
            .filter(ProcessingResult.processing_session_id == processing_session.id)
            .first()
        )
        if not result:
            result = ProcessingResult(
                user_id=user.id,
                audio_file_id=audio_file.id,
                processing_session_id=processing_session.id,
                target_language="en",
            )
            db.add(result)
            self._commit(db)
            db.refresh(result)

        return audio_file, processing_session, result

    def _set_status(self, db: Session, processing_session: ProcessingSession, status: str) -> None:
        processing_session.status = status
        if status != "failed":
            processing_session.error_message = None
        db.add(processing_session)

    def _mark_failed(self, db: Session, processing_session: ProcessingSession, message: str) -> None:
        try:
            processing_session.status = "failed"
            processing_session.error_message = message
            db.add(processing_session)
            db.commit()
            db.refresh(processing_session)
        except SQLAlchemyError:
            db.rollback()

    def _commit(self, db: Session) -> None:
        db.commit()
