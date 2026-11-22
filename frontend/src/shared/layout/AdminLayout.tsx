import { NavLink, Outlet } from 'react-router-dom'
import { cn } from '@/shared/utils/cn'

const SECCIONES = [
  { to: '/admin/resumen', texto: 'Resumen', icono: '📊' },
  { to: '/admin/pedidos', texto: 'Pedidos', icono: '🧾' },
  { to: '/admin/productos', texto: 'Productos', icono: '🍔' },
  { to: '/admin/categorias', texto: 'Categorías', icono: '🗂️' },
  { to: '/admin/usuarios', texto: 'Usuarios', icono: '👥' },
]

/** Sub-navegación del panel de administración. */
export function AdminLayout() {
  return (
    <div className="grid gap-6 lg:grid-cols-[200px_1fr]">
      <aside>
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-stone-400">Administración</p>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {SECCIONES.map((s) => (
            <NavLink
              key={s.to}
              to={s.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium',
                  isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-200/60',
                )
              }
            >
              <span aria-hidden>{s.icono}</span>
              {s.texto}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  )
}
