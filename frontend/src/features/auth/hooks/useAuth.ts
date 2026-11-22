import { useMutation } from '@tanstack/react-query'
import { registrar } from '@/features/auth/api/auth'
import type { LoginPayload, UserCreate } from '@/features/auth/types'
import { useAuthStore } from '@/store/authStore'

export function useLogin() {
  const login = useAuthStore((s) => s.login)
  return useMutation({ mutationFn: (credenciales: LoginPayload) => login(credenciales) })
}

export function useRegistro() {
  return useMutation({ mutationFn: (datos: UserCreate) => registrar(datos) })
}
