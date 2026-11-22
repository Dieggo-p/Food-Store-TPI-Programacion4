import { Button } from '@/shared/ui/Button'

interface PaginacionProps {
  /** Página actual, empezando en 0. */
  pagina: number
  totalPaginas: number
  onCambiar: (pagina: number) => void
  totalItems?: number
}

export function Paginacion({ pagina, totalPaginas, onCambiar, totalItems }: PaginacionProps) {
  if (totalPaginas <= 1) {
    return totalItems !== undefined ? (
      <p className="text-center text-xs text-stone-500">{totalItems} resultado(s)</p>
    ) : null
  }
  return (
    <nav className="flex flex-wrap items-center justify-center gap-3" aria-label="Paginación">
      <Button variante="secondary" tamano="sm" disabled={pagina === 0} onClick={() => onCambiar(pagina - 1)}>
        ← Anterior
      </Button>
      <span className="text-sm text-stone-600">
        Página <strong>{pagina + 1}</strong> de {totalPaginas}
        {totalItems !== undefined && <span className="text-stone-400"> · {totalItems} resultados</span>}
      </span>
      <Button
        variante="secondary"
        tamano="sm"
        disabled={pagina >= totalPaginas - 1}
        onClick={() => onCambiar(pagina + 1)}
      >
        Siguiente →
      </Button>
    </nav>
  )
}
