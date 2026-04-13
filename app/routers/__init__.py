from fastapi import APIRouter

from app.routers.audio import router as audio_router
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.processing import router as processing_router
from app.routers.qcm import router as qcm_router
from app.routers.sessions import router as sessions_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["health"])
api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(audio_router, prefix="/audio", tags=["audio"])
api_router.include_router(processing_router, prefix="/processing", tags=["processing"])
api_router.include_router(sessions_router, prefix="/sessions", tags=["sessions"])
api_router.include_router(qcm_router, prefix="/qcm", tags=["qcm"])
