from pathlib import Path

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.models.audio_file import AudioFile
from app.models.processing_result import ProcessingResult
from app.models.processing_session import ProcessingSession
from app.models.session import UserSession
from app.schemas.session import SessionDetailsData, SessionHistoryItem, SessionUpdateRequest


class SessionService:
    @staticmethod
    def _summary_text(processing_result: ProcessingResult | None) -> str | None:
        if not processing_result:
            return None
        return processing_result.detailed_summary or processing_result.short_summary

    def list_auth_sessions(self, db: Session, user_id: int) -> list[UserSession]:
        query = (
            select(UserSession)
            .where(UserSession.user_id == user_id)
            .order_by(UserSession.created_at.desc(), UserSession.id.desc())
        )
        return list(db.scalars(query).all())

    def get_auth_session(self, db: Session, session_id: int, user_id: int) -> UserSession:
        session = db.scalar(
            select(UserSession).where(UserSession.id == session_id, UserSession.user_id == user_id)
        )
        if not session:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
        return session

    def update_auth_session_status(
        self,
        db: Session,
        session_id: int,
        user_id: int,
        is_active: bool,
    ) -> UserSession:
        session = self.get_auth_session(db, session_id, user_id)
        session.is_active = is_active
        db.commit()
        db.refresh(session)
        return session

    def delete_auth_session(self, db: Session, session_id: int, user_id: int) -> None:
        session = self.get_auth_session(db, session_id, user_id)
        db.delete(session)
        db.commit()

    def list_processing_sessions(self, db: Session, user_id: int) -> list[SessionHistoryItem]:
        query = (
            select(ProcessingSession, AudioFile, ProcessingResult)
            .join(AudioFile, AudioFile.id == ProcessingSession.audio_file_id)
            .outerjoin(ProcessingResult, ProcessingResult.processing_session_id == ProcessingSession.id)
            .where(ProcessingSession.user_id == user_id)
            .order_by(ProcessingSession.updated_at.desc(), ProcessingSession.id.desc())
        )
        rows = db.execute(query).all()
        return [
            SessionHistoryItem(
                session_id=processing_session.id,
                file_name=audio_file.original_filename,
                status=processing_session.status,
                updated_at=processing_session.updated_at,
                target_language=processing_result.target_language if processing_result else None,
            )
            for processing_session, audio_file, processing_result in rows
        ]

    def get_processing_session_details(
        self,
        db: Session,
        session_id: int,
        user_id: int,
    ) -> SessionDetailsData:
        processing_session, audio_file, processing_result = self._get_processing_bundle(db, session_id, user_id)
        return SessionDetailsData(
            session_id=processing_session.id,
            file_name=audio_file.original_filename,
            status=processing_session.status,
            updated_at=processing_session.updated_at,
            target_language=processing_result.target_language if processing_result else None,
            transcription=processing_result.transcription_text if processing_result else None,
            summary=self._summary_text(processing_result),
            short_summary=processing_result.short_summary if processing_result else None,
            detailed_summary=processing_result.detailed_summary if processing_result else None,
            translated_text=processing_result.translated_text if processing_result else None,
        )

    def update_processing_session(
        self,
        db: Session,
        session_id: int,
        user_id: int,
        payload: SessionUpdateRequest,
    ) -> SessionDetailsData:
        processing_session, audio_file, processing_result = self._get_processing_bundle(db, session_id, user_id)
        if not processing_result:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No processing result exists for this session yet.",
            )

        if payload.transcription is not None:
            processing_result.transcription_text = payload.transcription.strip()
        if payload.summary is not None:
            processing_result.detailed_summary = payload.summary.strip()
            processing_result.short_summary = None
        if payload.short_summary is not None:
            processing_result.short_summary = payload.short_summary.strip()
        if payload.detailed_summary is not None:
            processing_result.detailed_summary = payload.detailed_summary.strip()
        if payload.translated_text is not None:
            processing_result.translated_text = payload.translated_text.strip()

        try:
            db.add(processing_result)
            db.commit()
            db.refresh(processing_result)
            db.refresh(processing_session)
        except SQLAlchemyError as exc:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update session content.",
            ) from exc

        return SessionDetailsData(
            session_id=processing_session.id,
            file_name=audio_file.original_filename,
            status=processing_session.status,
            updated_at=processing_session.updated_at,
            target_language=processing_result.target_language,
            transcription=processing_result.transcription_text,
            summary=self._summary_text(processing_result),
            short_summary=processing_result.short_summary,
            detailed_summary=processing_result.detailed_summary,
            translated_text=processing_result.translated_text,
        )

    def delete_processing_session(self, db: Session, session_id: int, user_id: int) -> None:
        processing_session, audio_file, _ = self._get_processing_bundle(db, session_id, user_id)
        file_path = Path(audio_file.file_path)

        try:
            db.delete(processing_session)
            db.delete(audio_file)
            db.commit()
        except SQLAlchemyError as exc:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete session.",
            ) from exc

        if file_path.exists():
            try:
                file_path.unlink()
            except OSError:
                pass

    def _get_processing_bundle(
        self,
        db: Session,
        session_id: int,
        user_id: int,
    ) -> tuple[ProcessingSession, AudioFile, ProcessingResult | None]:
        processing_session = db.scalar(select(ProcessingSession).where(ProcessingSession.id == session_id))
        if not processing_session:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Processing session not found.",
            )
        if processing_session.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to access this session.",
            )

        audio_file = db.scalar(
            select(AudioFile).where(
                AudioFile.id == processing_session.audio_file_id,
                AudioFile.user_id == user_id,
            )
        )
        if not audio_file:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Audio file not found.")

        processing_result = db.scalar(
            select(ProcessingResult).where(ProcessingResult.processing_session_id == processing_session.id)
        )
        return processing_session, audio_file, processing_result
