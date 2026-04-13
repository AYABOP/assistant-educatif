import logging
from pathlib import Path
from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import settings


logger = logging.getLogger(__name__)


class Base(DeclarativeBase):
    pass


def _build_engine(database_url: str):
    connect_args: dict[str, bool] = {}
    pool_pre_ping = True

    if database_url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
        pool_pre_ping = False

    return create_engine(database_url, pool_pre_ping=pool_pre_ping, connect_args=connect_args)


def _sqlite_fallback_url() -> str:
    fallback_path = Path(settings.sqlite_fallback_path).resolve()
    return f"sqlite:///{fallback_path.as_posix()}"


def _resolve_engine():
    primary_url = settings.database_url
    primary_error: Exception | None = None

    try:
        engine = _build_engine(primary_url)
        with engine.connect():
            pass
        return engine
    except Exception as exc:  # pragma: no cover - depends on local environment
        primary_error = exc

    fallback_url = _sqlite_fallback_url()
    logger.warning(
        "Primary database is unavailable, falling back to SQLite at %s. Original error: %s",
        fallback_url,
        primary_error,
    )
    engine = _build_engine(fallback_url)
    with engine.connect():
        pass
    return engine


engine = _resolve_engine()
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False, class_=Session)


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
