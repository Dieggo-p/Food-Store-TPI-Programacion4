from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.core.deps import require_role
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.service import CategoriaNoEncontrada, CategoriaService, NombreDuplicado
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork
from app.modules.usuarios.models import Usuario

router = APIRouter(prefix="/categorias", tags=["Categorías"])

AdminUser = Annotated[Usuario, Depends(require_role(["admin"]))]


def get_categoria_service() -> CategoriaService:
    return CategoriaService(CategoriaUnitOfWork())


ServiceDep = Annotated[CategoriaService, Depends(get_categoria_service)]

NO_ENCONTRADA = "Categoría no encontrada"
DUPLICADA = "Ya existe una categoría con ese nombre"


@router.get("", response_model=list[CategoriaRead], summary="Listar categorías activas")
def listar_categorias(service: ServiceDep) -> list[CategoriaRead]:
    return service.listar()


@router.get("/{categoria_id}", response_model=CategoriaRead, summary="Detalle de categoría")
def obtener_categoria(categoria_id: int, service: ServiceDep) -> CategoriaRead:
    try:
        return service.obtener(categoria_id)
    except CategoriaNoEncontrada:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=NO_ENCONTRADA)


@router.post(
    "",
    response_model=CategoriaRead,
    status_code=status.HTTP_201_CREATED,
    summary="Crear categoría",
)
def crear_categoria(datos: CategoriaCreate, _: AdminUser, service: ServiceDep) -> CategoriaRead:
    try:
        return service.crear(datos)
    except NombreDuplicado:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=DUPLICADA)


@router.put("/{categoria_id}", response_model=CategoriaRead, summary="Actualizar categoría")
def actualizar_categoria(
    categoria_id: int, datos: CategoriaUpdate, _: AdminUser, service: ServiceDep
) -> CategoriaRead:
    try:
        return service.actualizar(categoria_id, datos)
    except CategoriaNoEncontrada:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=NO_ENCONTRADA)
    except NombreDuplicado:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=DUPLICADA)


@router.delete(
    "/{categoria_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
    summary="Baja lógica de categoría",
)
def eliminar_categoria(categoria_id: int, _: AdminUser, service: ServiceDep) -> Response:
    try:
        service.eliminar(categoria_id)
    except CategoriaNoEncontrada:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=NO_ENCONTRADA)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
