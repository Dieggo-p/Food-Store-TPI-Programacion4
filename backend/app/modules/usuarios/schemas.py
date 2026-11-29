from datetime import datetime, timezone
from typing import Literal

from pydantic import EmailStr, field_validator
from sqlmodel import Field, SQLModel

Rol = Literal["user", "admin"]


class UserCreate(SQLModel):
    username: str = Field(min_length=3, max_length=50)
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class UserPublic(SQLModel):
    id: int
    username: str
    full_name: str
    email: str
    role: str
    disabled: bool
    created_at: datetime

    @field_validator("created_at", mode="after")
    @classmethod
    def _como_utc(cls, valor: datetime) -> datetime:
        return valor if valor.tzinfo else valor.replace(tzinfo=timezone.utc)
