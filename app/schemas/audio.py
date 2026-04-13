from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMBaseModel
from app.schemas.session import ProcessingSessionRead


class AudioFileRead(ORMBaseModel):
    id: int
    original_filename: str
    stored_filename: str
    file_path: str
    mime_type: str
    file_extension: str
    file_size: int
    created_at: datetime
    updated_at: datetime


class AudioUploadResponse(BaseModel):
    detail: str
    audio_file: AudioFileRead
    processing_session: ProcessingSessionRead


class AudioProcessData(BaseModel):
    session_id: int
    file_name: str
    status: str
    transcription: str | None = None
    summary: str | None = None
    short_summary: str | None = None
    detailed_summary: str | None = None
    translation: str | None = None
    target_language: str | None = None


class AudioProcessResponse(BaseModel):
    success: bool = True
    message: str
    data: AudioProcessData
