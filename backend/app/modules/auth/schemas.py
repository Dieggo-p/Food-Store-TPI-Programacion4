from sqlmodel import SQLModel

# Los schemas de usuario viven en el módulo usuarios; auth los reutiliza.
from app.modules.usuarios.schemas import UserCreate, UserPublic

__all__ = ["UserCreate", "UserPublic", "MensajeRespuesta"]


class MensajeRespuesta(SQLModel):
    message: str
