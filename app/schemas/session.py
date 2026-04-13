from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ORMBaseModel


class SessionRead(ORMBaseModel):
    id: int
    session_uuid: str
    is_active: bool
    created_at: datetime
    last_used_at: datetime


class SessionStatusUpdate(BaseModel):
    is_active: bool


class ProcessingSessionRead(ORMBaseModel):
    id: int
    audio_file_id: int
    status: str
    error_message: str | None
    created_at: datetime
    updated_at: datetime


class SessionHistoryItem(BaseModel):
    session_id: int
    file_name: str
    status: str
    updated_at: datetime | None = None
    target_language: str | None = None


class SessionDetailsData(BaseModel):
    session_id: int
    file_name: str
    status: str
    updated_at: datetime | None = None
    target_language: str | None = None
    transcription: str | None = None
    summary: str | None = None
    short_summary: str | None = None
    detailed_summary: str | None = None
    translated_text: str | None = None


class SessionUpdateRequest(BaseModel):
    transcription: str | None = Field(default=None, max_length=100000)
    summary: str | None = Field(default=None, max_length=100000)
    short_summary: str | None = Field(default=None, max_length=50000)
    detailed_summary: str | None = Field(default=None, max_length=100000)
    translated_text: str | None = Field(default=None, max_length=100000)


class SessionsListResponse(BaseModel):
    success: bool = True
    message: str
    data: list[SessionHistoryItem]


class SessionDetailsResponse(BaseModel):
    success: bool = True
    message: str
    data: SessionDetailsData


class SessionDeleteResponse(BaseModel):
    success: bool = True
    message: str
