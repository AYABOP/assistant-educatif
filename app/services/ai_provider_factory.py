"""Factory for selecting the active AI provider."""

from __future__ import annotations

from app.core.config import settings
from app.services.ai_provider import AIProvider, AIProviderError
from app.services.local_ai_provider import LocalAIProvider


def get_ai_provider() -> AIProvider:
    """Return the configured AI provider."""
    mode = settings.ai_provider_mode.strip().lower()

    if mode == "local":
        return LocalAIProvider()

    try:
        from app.services.openai_ai_provider import OpenAIAIProvider

        return OpenAIAIProvider()
    except Exception as exc:
        raise AIProviderError(
            f"Unable to initialize the OpenAI provider: {exc}",
            status_code=500,
        ) from exc
