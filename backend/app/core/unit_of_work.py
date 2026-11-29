from types import TracebackType
from typing import Callable, Self

from sqlmodel import Session

from app.core.database import session_factory


class UnitOfWork:
    """Unit of Work base.

    Abre la sesión en __enter__ y en __exit__ hace commit si no hubo excepción
    o rollback si la hubo; siempre cierra la sesión. Ningún Service ni Router
    llama a session.commit(): el commit ocurre únicamente acá.
    Las subclases crean sus repositorios en `_init_repositories`.
    """

    session: Session

    def __init__(self, factory: Callable[[], Session] = session_factory) -> None:
        self._session_factory = factory

    def __enter__(self) -> Self:
        self.session = self._session_factory()
        self._init_repositories()
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc_value: BaseException | None,
        traceback: TracebackType | None,
    ) -> None:
        try:
            if exc_type is None:
                self.session.commit()
            else:
                self.session.rollback()
        except Exception:
            self.session.rollback()
            raise
        finally:
            self.session.close()

    def _init_repositories(self) -> None:
        """Las subclases instancian aquí sus repositorios sobre self.session."""

    def flush(self) -> None:
        """Envía los cambios pendientes a la base sin confirmar (asigna ids)."""
        self.session.flush()
