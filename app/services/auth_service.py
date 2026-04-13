from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import create_access_token, get_password_hash, verify_password
from app.models.session import UserSession
from app.models.user import User
from app.schemas.auth import LoginRequest, RegisterRequest


class AuthService:
    def register(self, db: Session, payload: RegisterRequest) -> tuple[str, User, UserSession]:
        existing_user = db.scalar(select(User).where(User.email == payload.email))
        if existing_user:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered.")

        user = User(
            full_name=payload.full_name,
            email=payload.email,
            password_hash=get_password_hash(payload.password),
            preferred_language=payload.preferred_language,
        )
        db.add(user)
        db.flush()

        session = UserSession(user_id=user.id)
        db.add(session)
        db.commit()
        db.refresh(user)
        db.refresh(session)

        token = create_access_token(subject=str(user.id), session_id=session.session_uuid)
        return token, user, session

    def login(self, db: Session, payload: LoginRequest) -> tuple[str, User, UserSession]:
        user = db.scalar(select(User).where(User.email == payload.email))
        if not user or not verify_password(payload.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )

        session = UserSession(user_id=user.id)
        db.add(session)
        db.commit()
        db.refresh(session)

        token = create_access_token(subject=str(user.id), session_id=session.session_uuid)
        return token, user, session
