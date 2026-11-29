from typing import Annotated

from fastapi import APIRouter, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.config import settings
from app.core.deps import COOKIE_NAME, CurrentUser
from app.modules.auth.schemas import MensajeRespuesta, UserCreate, UserPublic
from app.modules.auth.service import AuthService
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork

router = APIRouter(prefix="/auth", tags=["Auth"])


def get_auth_service() -> AuthService:
    return AuthService(UsuarioUnitOfWork())


ServiceDep = Annotated[AuthService, Depends(get_auth_service)]


@router.post(
    "/register",
    response_model=UserPublic,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar usuario (rol user)",
)
def register(datos: UserCreate, service: ServiceDep) -> UserPublic:
    return service.registrar(datos)


@router.post("/token", response_model=MensajeRespuesta, summary="Login (setea cookie HttpOnly)")
def login(
    response: Response,
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: ServiceDep,
) -> MensajeRespuesta:
    token = service.login(form.username, form.password)
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        path="/",
    )
    # El token NO viaja en el cuerpo: solo en la cookie.
    return MensajeRespuesta(message="Login exitoso")


@router.post("/logout", response_model=MensajeRespuesta, summary="Logout (borra la cookie)")
def logout(response: Response) -> MensajeRespuesta:
    response.delete_cookie(
        key=COOKIE_NAME,
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
    )
    return MensajeRespuesta(message="Logout exitoso")


@router.get("/me", response_model=UserPublic, summary="Usuario autenticado")
def me(usuario: CurrentUser) -> UserPublic:
    return UserPublic.model_validate(usuario)
