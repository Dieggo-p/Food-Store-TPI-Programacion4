import axios, { AxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'

const CUENTA_DESACTIVADA = 'Cuenta de usuario desactivada'
// En estos endpoints un 401 es una respuesta esperada (credenciales malas o sin sesión)
const RUTAS_SIN_LIMPIEZA = ['/auth/token', '/auth/me']

/**
 * Cliente HTTP único. withCredentials: true hace que el navegador adjunte la
 * cookie HttpOnly en cada petición: el frontend nunca lee ni guarda el token.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError && error.response) {
      const { status, data } = error.response
      const url = error.config?.url ?? ''
      const detail = (data as { detail?: unknown } | undefined)?.detail
      const sesionVencida = status === 401 && !RUTAS_SIN_LIMPIEZA.some((ruta) => url.endsWith(ruta))
      const cuentaDesactivada = status === 400 && detail === CUENTA_DESACTIVADA
      if (sesionVencida || cuentaDesactivada) {
        // Al quedar sin usuario, ProtectedRoute redirige a /login.
        useAuthStore.getState().limpiarSesion()
      }
    }
    return Promise.reject(error)
  },
)
