interface MetaCampo {
  isTouched: boolean
  errors: unknown[]
}

/** Primer error de un campo de TanStack Form, solo si el usuario ya lo tocó. */
export function errorDeCampo(meta: MetaCampo, forzar = false): string | undefined {
  if (!(meta.isTouched || forzar) || meta.errors.length === 0) return undefined
  const primero = meta.errors.find((e) => e !== undefined && e !== null && e !== '')
  return primero === undefined ? undefined : String(primero)
}
