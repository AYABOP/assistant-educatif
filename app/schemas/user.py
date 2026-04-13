from datetime import datetime

from pydantic import EmailStr

from app.schemas.common import ORMBaseModel


class UserBase(ORMBaseModel):
    full_name: str
    email: EmailStr
    preferred_language: str | None = None


class UserCreate(UserBase):
    password: str


class UserRead(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime
