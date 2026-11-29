from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import CurrentUser, require_role
from app.modules.pedidos.schemas import (
    CambioEstado,
    EstadoPedido,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoEncontrado,
    ReglaDeNegocio,
)
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork
from app.modules.usuarios.models import Usuario

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])

AdminUser = Annotated[Usuario, Depends(require_role(["admin"]))]


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork())


ServiceDep = Annotated[PedidoService, Depends(get_pedido_service)]


def _404_pedido() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado")


def _403_ajeno() -> HTTPException:
    return HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="El pedido pertenece a otro usuario")


def _400(exc: Exception) -> HTTPException:
    return HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post(
    "",
    response_model=PedidoRead,
    status_code=status.HTTP_201_CREATED,
    summary="Crear pedido desde el carrito (RN-01)",
)
def crear_pedido(datos: PedidoCreate, usuario: CurrentUser, service: ServiceDep) -> PedidoRead:
    try:
        return service.crear(datos, usuario)
    except ProductoNoEncontrado as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc))
    except ReglaDeNegocio as exc:
        raise _400(exc)


@router.get(
    "",
    response_model=PedidosPaginados,
    summary="Listar pedidos: propios (user) o todos (admin)",
)
def listar_pedidos(
    usuario: CurrentUser,
    service: ServiceDep,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    estado: EstadoPedido | None = None,
) -> PedidosPaginados:
    return service.listar(usuario, estado=estado, skip=skip, limit=limit)


# Se declara ANTES de /{pedido_id} para que "resumen" no se interprete como id.
@router.get("/resumen", response_model=ResumenPedidos, summary="Indicadores del panel (admin)")
def resumen_pedidos(_: AdminUser, service: ServiceDep) -> ResumenPedidos:
    return service.resumen()


@router.get("/{pedido_id}", response_model=PedidoRead, summary="Detalle de pedido (dueño o admin)")
def obtener_pedido(pedido_id: int, usuario: CurrentUser, service: ServiceDep) -> PedidoRead:
    try:
        return service.obtener(pedido_id, usuario)
    except PedidoNoEncontrado:
        raise _404_pedido()
    except PedidoAjeno:
        raise _403_ajeno()


@router.patch(
    "/{pedido_id}/estado",
    response_model=PedidoRead,
    summary="Avanzar o cancelar según la máquina de estados (admin)",
)
def cambiar_estado(
    pedido_id: int, datos: CambioEstado, _: AdminUser, service: ServiceDep
) -> PedidoRead:
    try:
        return service.cambiar_estado(pedido_id, datos.estado)
    except PedidoNoEncontrado:
        raise _404_pedido()
    except ReglaDeNegocio as exc:
        raise _400(exc)


@router.patch(
    "/{pedido_id}/cancelar",
    response_model=PedidoRead,
    summary="Cancelar pedido propio en PENDIENTE (dueño)",
)
def cancelar_pedido(pedido_id: int, usuario: CurrentUser, service: ServiceDep) -> PedidoRead:
    try:
        return service.cancelar(pedido_id, usuario)
    except PedidoNoEncontrado:
        raise _404_pedido()
    except PedidoAjeno:
        raise _403_ajeno()
    except ReglaDeNegocio as exc:
        raise _400(exc)
