"""Base AI provider contract used by the processing workflow."""

from __future__ import annotations

from typing import Protocol


class AIProviderError(Exception):
    """Raised when an AI provider cannot complete an operation."""

    def __init__(self, message: str, *, status_code: int = 500) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class AIProvider(Protocol):
    """Contract shared by backend AI providers."""

    def transcribe_audio(self, file_path: str) -> str:
        """Return plain transcription text for the provided audio file."""

    def generate_short_summary(self, text: str) -> str:
        """Return a concise summary."""

    def generate_detailed_summary(self, text: str) -> str:
        """Return a detailed, revision-friendly summary."""

    def translate_text(self, text: str, target_language: str) -> str:
        """Return the translated text for the requested language."""
