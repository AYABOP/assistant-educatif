"""OpenAI service layer for transcription, summarization, and translation.

This module keeps all OpenAI-specific logic outside of FastAPI routers.
Routers or higher-level services can instantiate ``OpenAIService`` and map
``OpenAIServiceError`` into HTTP responses as needed.
"""

from __future__ import annotations

import logging
from pathlib import Path

from openai import APIConnectionError, APIError, APITimeoutError, BadRequestError, OpenAI

from app.core.config import settings


logger = logging.getLogger(__name__)


class OpenAIServiceError(Exception):
    """Raised when the OpenAI service cannot complete a requested operation."""

    def __init__(self, message: str, *, status_code: int = 500) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class OpenAIService:
    """Service wrapper around OpenAI APIs used by the backend.

    Supported operations:
    - audio transcription
    - short summary generation
    - detailed summary generation
    - translation to a selected output language
    """

    def __init__(
        self,
        *,
        api_key: str | None = None,
        text_model: str | None = None,
        transcription_model: str | None = None,
    ) -> None:
        """Initialize the OpenAI client using environment-backed settings."""
        self._api_key = api_key or settings.openai_api_key
        self._text_model = text_model or settings.openai_text_model
        self._transcription_model = transcription_model or settings.openai_transcription_model
        self._allowed_audio_extensions = self._parse_allowed_extensions()

        if not self._api_key:
            raise OpenAIServiceError(
                'OPENAI_API_KEY is not configured.',
                status_code=500,
            )

        self._client = OpenAI(
            api_key=self._api_key,
            timeout=settings.openai_timeout_seconds,
        )

    def transcribe_audio(self, file_path: str) -> str:
        """Read an audio file from disk and return its transcription."""
        path = self._validate_audio_file(file_path)

        try:
            with path.open('rb') as audio_file:
                response = self._client.audio.transcriptions.create(
                    model=self._transcription_model,
                    file=audio_file,
                )
        except (FileNotFoundError, PermissionError, OSError) as exc:
            raise OpenAIServiceError(
                f'Unable to read audio file: {exc}.',
                status_code=400,
            ) from exc
        except BadRequestError as exc:
            logger.exception("OpenAI transcription bad request: %s", exc)
            raise OpenAIServiceError(
                f'The audio file could not be processed by OpenAI: {exc}',
                status_code=400,
            ) from exc
        except (APIConnectionError, APITimeoutError) as exc:
            logger.exception("OpenAI transcription network/timeout error: %s", exc)
            raise OpenAIServiceError(
                f'OpenAI transcription request failed due to a network or timeout issue: {exc}',
                status_code=502,
            ) from exc
        except APIError as exc:
            logger.exception("OpenAI transcription API error: %s", exc)
            raise OpenAIServiceError(
                f'OpenAI transcription failed: {exc}',
                status_code=502,
            ) from exc

        transcript = (getattr(response, 'text', '') or '').strip()
        if not transcript:
            raise OpenAIServiceError(
                'OpenAI transcription returned an empty result.',
                status_code=502,
            )

        return transcript

    def generate_short_summary(self, text: str) -> str:
        """Generate a concise summary suitable for students."""
        content = self._validate_text_input(text, field_name='text')
        prompt = (
            'Summarize the following educational content for a student. '
            'Return a concise summary in 3 to 5 sentences. '
            'Keep the wording clear and simple.\n\n'
            f'Text:\n{content}'
        )
        return self._generate_text(prompt)

    def generate_detailed_summary(self, text: str) -> str:
        """Generate a longer and more structured student-friendly summary."""
        content = self._validate_text_input(text, field_name='text')
        prompt = (
            'Create a detailed and structured summary of the following educational content. '
            'Use clear paragraphs, preserve the important ideas, and explain them in a way that helps students revise.\n\n'
            f'Text:\n{content}'
        )
        return self._generate_text(prompt)

    def translate_text(self, text: str, target_language: str) -> str:
        """Translate the given text into the selected output language."""
        content = self._validate_text_input(text, field_name='text')
        normalized_language = self._validate_target_language(target_language)
        prompt = (
            'Translate the following educational content into the requested target language. '
            'Preserve meaning, clarity, and the original instructional tone.\n\n'
            f'Target language: {normalized_language}\n\n'
            f'Text:\n{content}'
        )
        return self._generate_text(prompt)

    def _generate_text(self, prompt: str) -> str:
        """Send a text-generation request to OpenAI and return plain output text."""
        try:
            response = self._client.responses.create(
                model=self._text_model,
                input=prompt,
            )
        except BadRequestError as exc:
            logger.exception("OpenAI text bad request: %s", exc)
            raise OpenAIServiceError(
                f'The text request sent to OpenAI was invalid: {exc}',
                status_code=400,
            ) from exc
        except (APIConnectionError, APITimeoutError) as exc:
            logger.exception("OpenAI text network/timeout error: %s", exc)
            raise OpenAIServiceError(
                f'OpenAI text request failed due to a network or timeout issue: {exc}',
                status_code=502,
            ) from exc
        except APIError as exc:
            logger.exception("OpenAI text API error: %s", exc)
            raise OpenAIServiceError(
                f'OpenAI text generation failed: {exc}',
                status_code=502,
            ) from exc

        output_text = (getattr(response, 'output_text', '') or '').strip()
        if not output_text:
            raise OpenAIServiceError(
                'OpenAI returned an empty text response.',
                status_code=502,
            )

        return output_text

    def _validate_audio_file(self, file_path: str) -> Path:
        """Validate that the requested audio file exists and has a supported extension."""
        if not file_path or not file_path.strip():
            raise OpenAIServiceError('Audio file path is required.', status_code=400)

        path = Path(file_path)
        if not path.exists():
            raise OpenAIServiceError('Audio file not found.', status_code=404)
        if not path.is_file():
            raise OpenAIServiceError('Audio path is not a file.', status_code=400)

        extension = path.suffix.lower().lstrip('.')
        if extension not in self._allowed_audio_extensions:
            allowed = ', '.join(sorted(self._allowed_audio_extensions))
            raise OpenAIServiceError(
                f'Unsupported audio format. Allowed formats: {allowed}.',
                status_code=400,
            )

        return path

    def _validate_text_input(self, text: str, *, field_name: str) -> str:
        """Ensure text input is present before sending it to OpenAI."""
        if not text or not text.strip():
            raise OpenAIServiceError(
                f'{field_name.capitalize()} must not be empty.',
                status_code=400,
            )
        return text.strip()

    def _validate_target_language(self, target_language: str) -> str:
        """Validate the requested target language."""
        normalized = target_language.strip().lower() if target_language else ''
        allowed_languages = {'ar', 'arabic', 'fr', 'french', 'en', 'english'}
        if normalized not in allowed_languages:
            raise OpenAIServiceError(
                'Invalid target language. Use Arabic, French, English, or their language codes: ar, fr, en.',
                status_code=400,
            )
        return normalized

    def _parse_allowed_extensions(self) -> set[str]:
        """Read supported audio extensions from application settings."""
        return {
            extension.strip().lower()
            for extension in settings.allowed_audio_extensions.split(',')
            if extension.strip()
        }
