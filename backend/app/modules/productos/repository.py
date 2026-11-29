from typing import Sequence

from sqlalchemy import func
from sqlmodel import Session, col, select

from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Producto)

    def search(
        self,
        *,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[int, Sequence[Producto]]:
        """Listado de productos activos con filtros; devuelve (total, página)."""
        condiciones = [col(Producto.activo).is_(True)]
        if search:
            condiciones.append(func.lower(Producto.nombre).contains(search.strip().lower()))
        if categoria_id is not None:
            condiciones.append(Producto.categoria_id == categoria_id)
        if disponible is not None:
            condiciones.append(col(Producto.disponible).is_(disponible))

        total_stmt = select(func.count()).select_from(Producto).where(*condiciones)
        total = self.session.exec(total_stmt).one()

        items_stmt = (
            select(Producto).where(*condiciones).order_by(col(Producto.id)).offset(skip).limit(limit)
        )
        return int(total), self.session.exec(items_stmt).all()
