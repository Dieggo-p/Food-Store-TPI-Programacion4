from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import require_role
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioNoEncontrado, UsuarioService
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork

router = APIRouter(prefix="/admin/usuarios", tags=["Usuarios (admin)"])

AdminUser = Annotated[Usuario, Depends(require_role(["admin"]))]


def get_usuario_service() -> UsuarioService:
    return UsuarioService(UsuarioUnitOfWork())


ServiceDep = Annotated[UsuarioService, Depends(get_usuario_service)]


def _no_encontrado() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado")


@router.get("", response_model=list[UserPublic], summary="Listado de usuarios")
def listar_usuarios(_: AdminUser, service: ServiceDep) -> list[UserPublic]:
    return service.listar()


@router.post("/{usuario_id}/activar", response_model=UserPublic, summary="Activar usuario")
def activar_usuario(usuario_id: int, _: AdminUser, service: ServiceDep) -> UserPublic:
    try:
        return service.activar(usuario_id)
    except UsuarioNoEncontrado:
        raise _no_encontrado()


@router.post("/{usuario_id}/desactivar", response_model=UserPublic, summary="Desactivar usuario")
def desactivar_usuario(usuario_id: int, admin: AdminUser, service: ServiceDep) -> UserPublic:
    try:
        return service.desactivar(usuario_id, admin_id=admin.id or 0)
    except UsuarioNoEncontrado:
        raise _no_encontrado()
