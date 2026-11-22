import { api } from '@/shared/api/axiosInstance'
import type { LoginPayload, MensajeRespuesta, UserCreate, UserPublic } from '@/features/auth/types'

export async function registrar(datos: UserCreate): Promise<UserPublic> {
  const { data } = await api.post<UserPublic>('/auth/register', datos)
  return data
}

/** Login con formulario OAuth2 (x-www-form-urlencoded). El JWT llega en la cookie HttpOnly. */
export async function login({ username, password }: LoginPayload): Promise<MensajeRespuesta> {
  const form = new URLSearchParams({ username, password })
  const { data } = await api.post<MensajeRespuesta>('/auth/token', form, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return data
}

export async function logout(): Promise<MensajeRespuesta> {
  const { data } = await api.post<MensajeRespuesta>('/auth/logout')
  return data
}

export async function obtenerPerfil(): Promise<UserPublic> {
  const { data } = await api.get<UserPublic>('/auth/me')
  return data
}
