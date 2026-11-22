export type { Rol, UserPublic } from '@/features/usuarios/types'

/** Espejo de UserCreate del backend. */
export interface UserCreate {
  username: string
  full_name: string
  email: string
  password: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface MensajeRespuesta {
  message: string
}
