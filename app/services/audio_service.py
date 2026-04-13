from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.audio_file import AudioFile
from app.models.processing_session import ProcessingSession
from app.models.user import User


class AudioService:
    def __init__(self) -> None:
        self.allowed_extensions = {
            extension.strip().lower()
            for extension in settings.allowed_audio_extensions.split(",")
            if extension.strip()
        }
        self.max_file_size_bytes = settings.max_audio_file_size_mb * 1024 * 1024
        self.upload_dir = Path(settings.uploads_dir)
        self.upload_dir.mkdir(parents=True, exist_ok=True)

    def upload_audio(
        self,
        db: Session,
        user: User,
        file: UploadFile,
    ) -> tuple[AudioFile, ProcessingSession]:
        extension = self._extract_extension(file.filename)
        self._validate_extension(extension)

        content = file.file.read()
        file_size = len(content)
        self._validate_size(file_size)

        stored_filename = f"{uuid4().hex}.{extension}"
        file_path = self.upload_dir / stored_filename

        try:
            with file_path.open("wb") as output:
                output.write(content)

            audio_file = AudioFile(
                user_id=user.id,
                original_filename=file.filename or stored_filename,
                stored_filename=stored_filename,
                file_path=str(file_path),
                mime_type=file.content_type or "application/octet-stream",
                file_extension=extension,
                file_size=file_size,
            )
            db.add(audio_file)
            db.flush()

            processing_session = db.scalar(
                select(ProcessingSession).where(ProcessingSession.audio_file_id == audio_file.id)
            )
            if processing_session:
                processing_session.status = "uploaded"
                processing_session.error_message = None
            else:
                processing_session = ProcessingSession(
                    user_id=user.id,
                    audio_file_id=audio_file.id,
                    status="uploaded",
                )
                db.add(processing_session)

            db.commit()
            db.refresh(audio_file)
            db.refresh(processing_session)
            return audio_file, processing_session
        except HTTPException:
            if file_path.exists():
                file_path.unlink()
            db.rollback()
            raise
        except Exception as exc:
            if file_path.exists():
                file_path.unlink()
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to store audio file.",
            ) from exc
        finally:
            file.file.close()

    def _extract_extension(self, filename: str | None) -> str:
        if not filename or "." not in filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The uploaded file must have a valid audio extension.",
            )
        return filename.rsplit(".", 1)[1].lower()

    def _validate_extension(self, extension: str) -> None:
        if extension not in self.allowed_extensions:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported audio format. Allowed formats: {', '.join(sorted(self.allowed_extensions))}.",
            )

    def _validate_size(self, file_size: int) -> None:
        if file_size == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The uploaded audio file is empty.",
            )
        if file_size > self.max_file_size_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Audio file exceeds the {settings.max_audio_file_size_mb} MB limit.",
            )
