import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import * as authApi from '@/features/auth/api/auth'
import type { LoginPayload, Rol, UserPublic } from '@/features/auth/types'

/** Datos mínimos de la sesión. Nunca se guarda el token (viaja en la cookie HttpOnly). */
export interface UsuarioSesion {
  id: number
  username: string
  full_name: string
  email: string
  role: Rol
}

interface AuthState {
  usuario: UsuarioSesion | null
  /** true mientras checkSession confirma la sesión con el backend. */
  cargando: boolean
  login: (credenciales: LoginPayload) => Promise<UsuarioSesion>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
  limpiarSesion: () => void
}

function aSesion(u: UserPublic): UsuarioSesion {
  return { id: u.id, username: u.username, full_name: u.full_name, email: u.email, role: u.role }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,

      login: async (credenciales) => {
        await authApi.login(credenciales) // el backend setea la cookie
        const perfil = aSesion(await authApi.obtenerPerfil())
        set({ usuario: perfil, cargando: false })
        return perfil
      },

      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          set({ usuario: null, cargando: false })
        }
      },

      checkSession: async () => {
        set({ cargando: true })
        try {
          const perfil = await authApi.obtenerPerfil()
          set({ usuario: aSesion(perfil), cargando: false })
        } catch {
          set({ usuario: null, cargando: false })
        }
      },

      limpiarSesion: () => set({ usuario: null, cargando: false }),
    }),
    {
      name: 'food-store-auth',
      storage: createJSONStorage(() => localStorage),
      // Solo se persiste el usuario: ni el token ni el flag de carga.
      partialize: (state) => ({ usuario: state.usuario }),
    },
  ),
)
