export type Rol = 'user' | 'admin'

/** Espejo de UserPublic del backend (nunca incluye hashed_password). */
export interface UserPublic {
  id: number
  username: string
  full_name: string
  email: string
  role: Rol
  disabled: boolean
  created_at: string
}
