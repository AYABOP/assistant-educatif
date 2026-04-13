"""Application configuration."""

from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Environment-backed application settings."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Educational Assistant API"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"

    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/assistant_educatif"
    sqlite_fallback_path: str = "assistant_educatif.db"

    secret_key: str = "replace-with-a-long-random-secret"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    uploads_dir: str = "uploads/audio"
    max_audio_file_size_mb: int = 25
    allowed_audio_extensions: str = "mp3,wav,m4a,aac,ogg,flac"

    openai_api_key: str = ""
    openai_text_model: str = "gpt-5-mini"
    openai_transcription_model: str = "gpt-4o-mini-transcribe"
    openai_timeout_seconds: int = 120
    ai_provider_mode: str = "openai"
    local_whisper_model_size: str = "small"
    local_whisper_device: str = "cpu"
    local_whisper_compute_type: str = "int8"
    local_summary_model: str = "csebuetnlp/mT5_multilingual_XLSum"
    local_summary_device: str = "cpu"
    local_summary_short_max_new_tokens: int = 96
    local_summary_detailed_max_new_tokens: int = 196
    local_summary_chunk_chars: int = 2200
    local_translation_model: str = "facebook/nllb-200-distilled-600M"


settings = Settings()
