# Food Store — Sistema de pedidos de comida

Trabajo Práctico Integrador · **Programación 4** · Tecnicatura Universitaria en Programación (UTN)

Aplicación web completa para un negocio de comidas: los clientes se registran, recorren el catálogo, arman un carrito y confirman pedidos; el administrador gestiona categorías, productos, stock, pedidos y usuarios desde un panel.

| | |
|---|---|
| **Alumno** | Diego Pavón |
| **Repositorio** | https://github.com/Dieggo-p/Food-Store-TPI-Programacion4 |
| **Video de demostración** | https://youtu.be/fbmJNSk7pjs?si=BstuhmUG-hpNWuTE |

---

## Stack

| Capa | Tecnologías |
|---|---|
| Backend | Python 3.11–3.13 · FastAPI 0.115 · SQLModel 0.0.22 · PostgreSQL 15+ · python-jose (JWT) · Passlib + bcrypt 4.0.1 · pydantic-settings |
| Frontend | Node 20.19+ · React 19 · TypeScript 5.9 (`strict`) · Vite 7 · Tailwind CSS 4 · TanStack Query 5 / Form 1 / Table 8 · React Router 7 · Zustand 5 · Axios 1 · pnpm |

---

## Requisitos

- **Python 3.11, 3.12 o 3.13** (SQLModel 0.0.22 no funciona con 3.14).
- **PostgreSQL 15 o superior** (para desarrollo rápido se puede usar SQLite, ver más abajo).
- **Node.js 20.19 o superior** y **pnpm 9 o superior** (`npm install -g pnpm`).
- Git.

---

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/Dieggo-p/Food-Store-TPI-Programacion4
cd food-store
```

### 2. Base de datos

Crear la base vacía en PostgreSQL (las tablas las crea la aplicación):

```bash
psql -U postgres -c "CREATE DATABASE foodstore_db;"
```

> **Alternativa sin PostgreSQL:** en el paso 3, dentro de `backend/.env`, usar `DATABASE_URL=sqlite:///./foodstore.db`.

### 3. Backend

```bash
cd backend

# Entorno virtual
python -m venv venv
# Windows (PowerShell):
venv\Scripts\Activate.ps1
# Linux / macOS:
source venv/bin/activate

# Dependencias
pip install -r requirements.txt

# Variables de entorno: copiar el ejemplo y ajustar usuario/contraseña de PostgreSQL
# Windows:  copy .env.example .env
# Linux/macOS:
cp .env.example .env

# Cargar datos iniciales (idempotente: se puede ejecutar varias veces)
python -m app.db.seed

# Levantar la API
uvicorn app.main:app --reload
```

La API queda en **http://localhost:8000**:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- Prefijo de todos los endpoints: `/api/v1`

### 4. Frontend

En otra terminal:

```bash
cd frontend
# Windows:  copy .env.example .env
cp .env.example .env
pnpm install
pnpm build      # verifica los tipos (tsc -b) y compila
pnpm dev
```

La aplicación queda en **http://localhost:5173**.

> Abrir el frontend como `http://localhost:5173` (no `127.0.0.1`): es el origen permitido en CORS y la cookie de sesión se comparte entre `localhost:5173` y `localhost:8000`.

---

## Variables de entorno

### `backend/.env`

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a la base | `postgresql://postgres:postgres@localhost:5432/foodstore_db` · desarrollo: `sqlite:///./foodstore.db` |
| `SECRET_KEY` | Firma del JWT (mínimo 32 caracteres) | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo del JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración del token y de la cookie | `30` |
| `FRONTEND_ORIGIN` | Origen permitido en CORS (con credenciales) | `http://localhost:5173` |
| `COOKIE_SECURE` | `true` solo si se sirve por HTTPS | `false` |

### `frontend/.env`

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:8000/api/v1` |

---

## Usuarios del seed

| Rol | Usuario | Contraseña |
|---|---|---|
| **admin** | `admin` | `Admin1234!` |
| user (demo) | `cliente` | `Cliente1234!` |

El seed carga además **5 categorías** (Pizzas, Hamburguesas, Ensaladas, Bebidas, Postres) y **12 productos** con stock e imagen.

---

## Funcionalidades

### Cliente (`user`)
- Registro y login (TanStack Form con validaciones).
- Catálogo paginado en el servidor, con búsqueda por nombre, filtro por categoría, *skeleton* de carga y estado vacío.
- Carrito persistido en el navegador (sobrevive a recargas).
- Checkout con dirección, forma de pago (efectivo o transferencia) y notas.
- «Mis pedidos»: listado, detalle y cancelación mientras está `PENDIENTE`.

### Administrador (`admin`)
- **Resumen**: tarjetas con pendientes, en preparación, entregados, cancelados, pedidos de hoy e ingresos entregados.
- **Categorías y productos**: ABM con TanStack Table + TanStack Form, cambio de stock y disponibilidad, baja lógica.
- **Pedidos**: tabla con filtro por estado y botones para avanzar o cancelar según la máquina de estados.
- **Usuarios**: activar y desactivar cuentas (el admin no puede desactivarse a sí mismo).

---

## Arquitectura

### Backend: módulos por dominio con capas

```
backend/app/
├── main.py                 FastAPI, CORS con credenciales, routers bajo /api/v1
├── core/
│   ├── config.py           Settings (pydantic-settings, lee .env)
│   ├── database.py         engine, create_all_tables, session_factory
│   ├── security.py         hash bcrypt, create_access_token, decode_access_token
│   ├── deps.py             get_current_user, get_current_active_user, require_role
│   ├── unit_of_work.py     UnitOfWork: commit / rollback / close en __exit__
│   └── base_repository.py  BaseRepository[T]: get_by_id, get_all, add, delete
├── modules/
│   ├── auth/               router, service, schemas (usa el modelo Usuario)
│   ├── usuarios/           models, schemas, repository, unit_of_work, service, router
│   ├── categorias/         ídem
│   ├── productos/          ídem
│   └── pedidos/            ídem (Pedido y DetallePedido)
└── db/seed.py              carga idempotente
```

Flujo unidireccional **Router → Service → Unit of Work → Repository → Model**:

- El **Router** valida con schemas, resuelve sesión y rol con `Depends`, obtiene el Service con `Depends(get_<modulo>_service)` y traduce las excepciones de dominio a `HTTPException`. Nunca abre el Unit of Work.
- El **Service** aplica las reglas dentro de `with self.uow as uow:` y devuelve el schema de salida dentro del bloque.
- El **Unit of Work** hace `commit` en `__exit__` si no hubo excepción y `rollback` si la hubo. **Ningún Service ni Router llama a `session.commit()`.**
- Los **Repositories** solo consultan con `select`, sin reglas de negocio.

### Frontend: organización por features

```
frontend/src/
├── shared/      api/ (axiosInstance, handleApiError, queryClient) · ui/ · components/ · layout/ · utils/
├── features/    auth · categorias · productos · usuarios · pedidos
│                (cada una con pages/ components/ hooks/ api/ types/)
├── store/       authStore.ts · cartStore.ts   (Zustand + persist)
├── routes/      AppRouter.tsx · ProtectedRoute.tsx
├── App.tsx      checkSession al montar
└── main.tsx     QueryClientProvider
```

- **Estado del servidor** (catálogo, pedidos, usuarios, resumen): TanStack Query con `useQuery` / `useMutation` e `invalidateQueries` en `onSuccess`.
- **Estado del cliente**: `authStore` (sesión, `persist` con `partialize` que guarda solo el usuario, nunca el token) y `cartStore` (carrito con `persist`).
- **Axios**: `withCredentials: true` e interceptor que, ante un 401 fuera de `/auth/token` y `/auth/me` o un 400 «Cuenta de usuario desactivada», limpia la sesión.
- **ProtectedRoute**: sin sesión redirige a `/login`; sin el rol, a `/unauthorized`. La protección real está en el backend (`require_role`).

---

## Autenticación

1. `POST /api/v1/auth/token` (formulario OAuth2) → el JWT viaja en la cookie **HttpOnly** `access_token` (30 minutos). El cuerpo **no** incluye el token.
2. El navegador adjunta la cookie en cada petición (`withCredentials`). El frontend nunca lee ni guarda el token.
3. `get_current_user` lee la cookie y valida firma y expiración (401 si falla); `get_current_active_user` rechaza cuentas desactivadas (400).
4. `require_role(["admin"])` devuelve 403 si el rol no está permitido.
5. `POST /api/v1/auth/logout` borra la cookie.

---

## API REST (resumen)

| Método | Endpoint | Acceso | Respuesta |
|---|---|---|---|
| POST | `/auth/register` | Público | 201 `UserPublic` · 409 duplicado |
| POST | `/auth/token` | Público | 200 + cookie · 401 credenciales · 400 desactivado |
| POST | `/auth/logout` | Público | 200 |
| GET | `/auth/me` | Sesión | 200 `UserPublic` |
| GET | `/admin/usuarios` | admin | 200 `list[UserPublic]` |
| POST | `/admin/usuarios/{id}/activar` · `/desactivar` | admin | 200 · 404 · 400 (auto-desactivar) |
| GET | `/categorias` · `/categorias/{id}` | Público | 200 · 404 |
| POST · PUT · DELETE | `/categorias` · `/categorias/{id}` | admin | 201 · 200 · 204 · 404 · 409 |
| GET | `/productos?skip&limit&search&categoria_id&disponible` | Público | 200 `ProductosPaginados` |
| GET | `/productos/{id}` | Público | 200 · 404 |
| POST · PUT · DELETE | `/productos` · `/productos/{id}` | admin | 201 · 200 · 204 · 404 |
| PATCH | `/productos/{id}/stock` | admin | 200 · 404 |
| POST | `/pedidos` | Sesión | 201 · 404 producto · 400 stock/no disponible/repetido |
| GET | `/pedidos?skip&limit&estado` | Sesión | propios (user) o todos (admin) |
| GET | `/pedidos/resumen` | admin | 200 `ResumenPedidos` |
| GET | `/pedidos/{id}` | Dueño o admin | 200 · 404 · 403 |
| PATCH | `/pedidos/{id}/estado` | admin | 200 · 404 · 400 transición inválida |
| PATCH | `/pedidos/{id}/cancelar` | Dueño | 200 · 404 · 403 · 400 si no está PENDIENTE |

La documentación completa, con todos los schemas, está en `/docs` y `/redoc`.

---

## Reglas de negocio

| Regla | Implementación |
|---|---|
| **RN-01** Crear pedido | Al menos un ítem y sin productos repetidos. Por cada ítem, en la misma iteración: verifica que exista y esté activo, disponible y con stock; descuenta el stock y crea la línea copiando nombre y precio. Todo en una transacción: si algo falla, no se persiste nada. |
| **RN-02** Transiciones | Diccionario `TRANSICIONES` en `pedidos/service.py`: `PENDIENTE → EN_PREPARACION / CANCELADO`, `EN_PREPARACION → ENTREGADO / CANCELADO`; `ENTREGADO` y `CANCELADO` son terminales. Una transición inválida responde 400. |
| **RN-03** Cancelar | Restituye el stock de cada línea en la misma transacción que cambia el estado. |
| **RN-04** Permisos | El cliente solo ve y cancela sus pedidos, y solo en `PENDIENTE`; el admin ve todos y avanza o cancela cualquiera no terminal. |
| **RN-05** Inmutabilidad | Las líneas guardan `nombre_producto` y `precio_unitario`; no existen endpoints para editar ni borrar pedidos. |
| **RN-06** Datos del pedido | `forma_pago ∈ {EFECTIVO, TRANSFERENCIA}` y `direccion_entrega` de 5 a 200 caracteres, validados en el schema. |

---

## Video de demostración

Link: https://youtu.be/fbmJNSk7pjs?si=BstuhmUG-hpNWuTE

Contenido: presentación con cámara, registro de un cliente, compra completa, gestión como administrador (avance de estados, stock, usuarios) y cancelación de un pedido con restitución de stock.
