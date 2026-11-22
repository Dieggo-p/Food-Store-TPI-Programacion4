import { useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { cn } from '@/shared/utils/cn'

const linkClase = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-brand-50 text-brand-700' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  )

export function Navbar() {
  const usuario = useAuthStore((s) => s.usuario)
  const logout = useAuthStore((s) => s.logout)
  const cantidad = useCartStore((s) => s.items.reduce((acc, i) => acc + i.cantidad, 0))
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const cerrarSesion = async () => {
    await logout()
    queryClient.removeQueries({ queryKey: ['pedidos'] })
    queryClient.removeQueries({ queryKey: ['usuarios'] })
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        <Link to="/" className="mr-2 flex items-center gap-2 transition-opacity hover:opacity-80">
          <img src="/favicon.svg" alt="" className="size-8" />
          <span className="font-display text-xl font-bold text-stone-900">Food Store</span>
        </Link>

        <nav className="order-last flex w-full items-center gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1">
          <NavLink to="/" end className={linkClase}>
            Catálogo
          </NavLink>
          <NavLink to="/carrito" className={linkClase}>
            Carrito
            {cantidad > 0 && (
              <span className="ml-1.5 rounded-full bg-brand-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
                {cantidad}
              </span>
            )}
          </NavLink>
          {usuario && (
            <NavLink to="/mis-pedidos" className={linkClase}>
              Mis pedidos
            </NavLink>
          )}
          {usuario?.role === 'admin' && (
            <NavLink to="/admin" className={linkClase}>
              Panel admin
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {usuario ? (
            <>
              <div className="hidden text-right lg:block">
                <p className="text-sm font-medium leading-tight text-stone-900">{usuario.full_name}</p>
                <Badge tono={usuario.role === 'admin' ? 'violeta' : 'gris'}>{usuario.role}</Badge>
              </div>
              <Button variante="secondary" tamano="sm" onClick={cerrarSesion}>
                Cerrar sesión
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 hover:text-brand-700">
                Ingresar
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
