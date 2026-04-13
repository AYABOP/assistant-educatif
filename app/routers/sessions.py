from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.routers.dependencies import get_current_user
from app.schemas.session import (
    ProcessingSessionRead,
    SessionDeleteResponse,
    SessionDetailsResponse,
    SessionsListResponse,
    SessionRead,
    SessionStatusUpdate,
    SessionUpdateRequest,
)
from app.services.session_service import SessionService

router = APIRouter()
session_service = SessionService()


@router.get('/auth', response_model=list[SessionRead])
def list_auth_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[SessionRead]:
    sessions = session_service.list_auth_sessions(db, current_user.id)
    return [SessionRead.model_validate(item) for item in sessions]


@router.get('/auth/{session_id}', response_model=SessionRead)
def get_auth_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SessionRead:
    session = session_service.get_auth_session(db, session_id, current_user.id)
    return SessionRead.model_validate(session)


@router.patch('/auth/{session_id}', response_model=SessionRead)
def update_auth_session(
    session_id: int,
    payload: SessionStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SessionRead:
    session = session_service.update_auth_session_status(db, session_id, current_user.id, payload.is_active)
    return SessionRead.model_validate(session)


@router.delete('/auth/{session_id}', status_code=status.HTTP_204_NO_CONTENT)
def delete_auth_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    session_service.delete_auth_session(db, session_id, current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get('', response_model=SessionsListResponse)
def list_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SessionsListResponse:
    items = session_service.list_processing_sessions(db, current_user.id)
    return SessionsListResponse(message='Sessions fetched successfully.', data=items)


@router.get('/{session_id}', response_model=SessionDetailsResponse)
def get_session_details(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SessionDetailsResponse:
    details = session_service.get_processing_session_details(db, session_id, current_user.id)
    return SessionDetailsResponse(message='Session details fetched successfully.', data=details)


@router.put('/{session_id}', response_model=SessionDetailsResponse)
def update_session(
    session_id: int,
    payload: SessionUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SessionDetailsResponse:
    details = session_service.update_processing_session(db, session_id, current_user.id, payload)
    return SessionDetailsResponse(message='Session updated successfully.', data=details)


@router.delete('/{session_id}', response_model=SessionDeleteResponse)
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SessionDeleteResponse:
    session_service.delete_processing_session(db, session_id, current_user.id)
    return SessionDeleteResponse(message='Session deleted successfully.')
