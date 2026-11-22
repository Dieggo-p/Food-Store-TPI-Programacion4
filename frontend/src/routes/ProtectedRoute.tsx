import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Rol } from '@/features/auth/types'
import { Spinner } from '@/shared/components/Spinner'
import { useAuthStore } from '@/store/authStore'

interface ProtectedRouteProps {
  /** Roles permitidos. Sin roles: alcanza con tener sesión. */
  roles?: Rol[]
  children?: ReactNode
}

/**
 * Sin sesión redirige a /login; sin el rol, a /unauthorized.
 * Ocultar pantallas no reemplaza a require_role: la protección real está en el backend.
 */
export function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const usuario = useAuthStore((s) => s.usuario)
  const cargando = useAuthStore((s) => s.cargando)
  const location = useLocation()

  if (cargando) return <Spinner texto="Verificando sesión…" />

  if (!usuario) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }

  if (roles && !roles.includes(usuario.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children ? <>{children}</> : <Outlet />
}
