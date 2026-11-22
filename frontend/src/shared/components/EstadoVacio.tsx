import type { ReactNode } from 'react'

interface EstadoVacioProps {
  titulo: string
  descripcion?: string
  icono?: string
  accion?: ReactNode
}

export function EstadoVacio({ titulo, descripcion, icono = '🍽️', accion }: EstadoVacioProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-stone-300 px-6 py-14 text-center">
      <span className="text-4xl" aria-hidden>
        {icono}
      </span>
      <h3 className="text-lg font-semibold">{titulo}</h3>
      {descripcion && <p className="max-w-sm text-sm text-stone-500">{descripcion}</p>}
      {accion}
    </div>
  )
}
