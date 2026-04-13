from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import settings
from app.db.database import Base, engine
from app import models  # noqa: F401
from app.routers import api_router
from app.services.processing_service import ProcessingService
from app.services.qcm_service import QcmService


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    app.state.processing_service = ProcessingService()
    app.state.qcm_service = QcmService()
    app.state.qcm_service.load()
    yield


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    debug=settings.debug,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _safe_detail(detail):
    if detail is None:
        return None

    if isinstance(detail, (str, int, float, bool)):
        return detail

    if isinstance(detail, list):
        return [_safe_detail(item) for item in detail]

    if isinstance(detail, dict):
        return {str(key): _safe_detail(value) for key, value in detail.items()}

    try:
        return jsonable_encoder(detail)
    except Exception:
        return str(detail)


def _error_payload(message: str, detail: str | list | dict | None = None) -> dict:
    payload = {"success": False, "message": message}
    if detail is not None:
        payload["detail"] = _safe_detail(detail)
    return payload


@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException):
    detail = _safe_detail(exc.detail)
    if detail is None:
        detail = "Request failed."
    message = detail if isinstance(detail, str) else "Request failed."
    return JSONResponse(status_code=exc.status_code, content=_error_payload(message, detail))


@app.exception_handler(RequestValidationError)
async def request_validation_exception_handler(_: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content=_error_payload("Validation failed.", _safe_detail(exc.errors())),
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(_: Request, exc: SQLAlchemyError):
    return JSONResponse(
        status_code=500,
        content=_error_payload("A database error occurred.", str(exc.__class__.__name__)),
    )


app.include_router(api_router, prefix=settings.api_v1_prefix)
