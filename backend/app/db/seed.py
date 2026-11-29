"""Carga inicial idempotente: admin, categorías y productos.

Uso (desde la carpeta backend/):  python -m app.db.seed
Se puede ejecutar varias veces: solo crea lo que todavía no existe.
"""

from app.core.database import create_all_tables
from app.core.security import hash_password
from app.core.unit_of_work import UnitOfWork
from app.modules.categorias.models import Categoria
from app.modules.categorias.repository import CategoriaRepository
from app.modules.productos.models import Producto
from app.modules.productos.repository import ProductoRepository
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository
from sqlmodel import select

ADMIN = {
    "username": "admin",
    "password": "Admin1234!",
    "full_name": "Administrador Food Store",
    "email": "admin@foodstore.com",
}

CLIENTE_DEMO = {
    "username": "cliente",
    "password": "Cliente1234!",
    "full_name": "Cliente de Prueba",
    "email": "cliente@foodstore.com",
}

CATEGORIAS: list[dict[str, str]] = [
    {"nombre": "Pizzas", "descripcion": "Pizzas a la piedra, porción o entera"},
    {"nombre": "Hamburguesas", "descripcion": "Hamburguesas caseras con papas"},
    {"nombre": "Ensaladas", "descripcion": "Opciones frescas y livianas"},
    {"nombre": "Bebidas", "descripcion": "Gaseosas, aguas y jugos"},
    {"nombre": "Postres", "descripcion": "Dulces para cerrar la comida"},
]

UNSPLASH = "https://images.unsplash.com/{}?auto=format&fit=crop&w=600&q=70"

PRODUCTOS: list[dict[str, str | float | int]] = [
    {"categoria": "Pizzas", "nombre": "Pizza Muzzarella", "precio_base": 9500, "stock": 25,
     "descripcion": "Salsa de tomate, muzzarella y aceitunas.", "img": "photo-1513104890138-7c749659a591"},
    {"categoria": "Pizzas", "nombre": "Pizza Napolitana", "precio_base": 10800, "stock": 20,
     "descripcion": "Muzzarella, rodajas de tomate, ajo y orégano.", "img": "photo-1574071318508-1cdbab80d002"},
    {"categoria": "Pizzas", "nombre": "Pizza Fugazzeta", "precio_base": 11200, "stock": 15,
     "descripcion": "Rellena de muzzarella con cebolla.", "img": "photo-1565299624946-b28f40a0ae38"},
    {"categoria": "Hamburguesas", "nombre": "Hamburguesa Clásica", "precio_base": 8900, "stock": 30,
     "descripcion": "Medallón de carne, lechuga, tomate y queso.", "img": "photo-1568901346375-23c9450c58cd"},
    {"categoria": "Hamburguesas", "nombre": "Hamburguesa Doble Bacon", "precio_base": 11500, "stock": 18,
     "descripcion": "Doble medallón, cheddar y panceta crocante.", "img": "photo-1553979459-d2229ba7433b"},
    {"categoria": "Hamburguesas", "nombre": "Papas Fritas", "precio_base": 4200, "stock": 40,
     "descripcion": "Porción grande de papas bastón.", "img": "photo-1573080496219-bb080dd4f877"},
    {"categoria": "Ensaladas", "nombre": "Ensalada César", "precio_base": 7600, "stock": 12,
     "descripcion": "Lechuga, pollo grillado, croutons y parmesano.", "img": "photo-1546793665-c74683f339c1"},
    {"categoria": "Ensaladas", "nombre": "Bowl Veggie", "precio_base": 7900, "stock": 10,
     "descripcion": "Quinoa, palta, garbanzos y vegetales asados.", "img": "photo-1512621776951-a57141f2eefd"},
    {"categoria": "Bebidas", "nombre": "Gaseosa 500 ml", "precio_base": 2200, "stock": 60,
     "descripcion": "Línea cola, lima-limón o naranja.", "img": "photo-1581636625402-29b2a704ef13"},
    {"categoria": "Bebidas", "nombre": "Limonada con Menta", "precio_base": 3500, "stock": 25,
     "descripcion": "Limonada natural con menta y jengibre.", "img": "photo-1523371054106-bbf80586c38c"},
    {"categoria": "Postres", "nombre": "Helado 1/4 kg", "precio_base": 5200, "stock": 20,
     "descripcion": "Hasta tres gustos a elección.", "img": "photo-1563805042-7684c019e1cb"},
    {"categoria": "Postres", "nombre": "Torta de Chocolate", "precio_base": 4800, "stock": 8,
     "descripcion": "Porción de torta húmeda de chocolate.", "img": "photo-1578985545062-69928b1d9587"},
]


class SeedUnitOfWork(UnitOfWork):
    usuarios: UsuarioRepository
    categorias: CategoriaRepository
    productos: ProductoRepository

    def _init_repositories(self) -> None:
        self.usuarios = UsuarioRepository(self.session)
        self.categorias = CategoriaRepository(self.session)
        self.productos = ProductoRepository(self.session)


def _crear_usuario(uow: SeedUnitOfWork, datos: dict[str, str], role: str) -> bool:
    if uow.usuarios.get_by_username(datos["username"]) is not None:
        return False
    uow.usuarios.add(
        Usuario(
            username=datos["username"],
            full_name=datos["full_name"],
            email=datos["email"],
            hashed_password=hash_password(datos["password"]),
            role=role,
        )
    )
    return True


def run() -> None:
    create_all_tables()
    creados = {"usuarios": 0, "categorias": 0, "productos": 0}

    with SeedUnitOfWork() as uow:
        creados["usuarios"] += int(_crear_usuario(uow, ADMIN, "admin"))
        creados["usuarios"] += int(_crear_usuario(uow, CLIENTE_DEMO, "user"))

        categorias_por_nombre: dict[str, Categoria] = {}
        for datos_cat in CATEGORIAS:
            categoria = uow.categorias.get_by_nombre(datos_cat["nombre"])
            if categoria is None:
                categoria = uow.categorias.add(Categoria(**datos_cat))
                creados["categorias"] += 1
            categorias_por_nombre[categoria.nombre] = categoria

        for datos_prod in PRODUCTOS:
            nombre = str(datos_prod["nombre"])
            existe = uow.session.exec(select(Producto).where(Producto.nombre == nombre)).first()
            if existe is not None:
                continue
            categoria = categorias_por_nombre[str(datos_prod["categoria"])]
            uow.productos.add(
                Producto(
                    categoria_id=categoria.id or 0,
                    nombre=nombre,
                    descripcion=str(datos_prod["descripcion"]),
                    precio_base=float(datos_prod["precio_base"]),
                    imagen_url=UNSPLASH.format(datos_prod["img"]),
                    stock=int(datos_prod["stock"]),
                )
            )
            creados["productos"] += 1

    print(
        "Seed OK -> nuevos: "
        f"{creados['usuarios']} usuarios, {creados['categorias']} categorías, "
        f"{creados['productos']} productos."
    )
    print(f"Admin: {ADMIN['username']} / {ADMIN['password']}")
    print(f"Cliente demo: {CLIENTE_DEMO['username']} / {CLIENTE_DEMO['password']}")


if __name__ == "__main__":
    run()
