"""AI provider backed by the OpenAI API."""

from __future__ import annotations

from app.services.ai_provider import AIProviderError
from app.services.openai_service import OpenAIService, OpenAIServiceError


class OpenAIAIProvider:
    """Adapt ``OpenAIService`` to the generic processing provider contract."""

    def __init__(self) -> None:
        self._service = OpenAIService()

    def transcribe_audio(self, file_path: str) -> str:
        return self._run(self._service.transcribe_audio, file_path)

    def generate_short_summary(self, text: str) -> str:
        return self._run(self._service.generate_short_summary, text)

    def generate_detailed_summary(self, text: str) -> str:
        return self._run(self._service.generate_detailed_summary, text)

    def translate_text(self, text: str, target_language: str) -> str:
        return self._run(self._service.translate_text, text, target_language)

    def _run(self, fn, *args):
        try:
            return fn(*args)
        except OpenAIServiceError as exc:
            raise AIProviderError(exc.message, status_code=exc.status_code) from exc
