from pydantic import BaseModel, Field


class TranslationRequest(BaseModel):
    target_language: str = Field(min_length=2, max_length=10)


class ProcessingRunRequest(BaseModel):
    target_language: str | None = Field(default=None, min_length=2, max_length=10)


class ProcessingStatusData(BaseModel):
    session_id: int
    status: str
    transcription: str | None = None
    summary: str | None = None
    short_summary: str | None = None
    detailed_summary: str | None = None
    translated_text: str | None = None
    target_language: str | None = None


class ProcessingStatusResponse(BaseModel):
    success: bool = True
    message: str
    data: ProcessingStatusData


class TranscriptionResponse(ProcessingStatusResponse):
    pass


class SummarizationResponse(ProcessingStatusResponse):
    pass


class TranslationResponse(ProcessingStatusResponse):
    pass
