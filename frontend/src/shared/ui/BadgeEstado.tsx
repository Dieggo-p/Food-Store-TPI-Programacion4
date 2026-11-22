import { ETIQUETA_ESTADO, type EstadoPedido } from '@/features/pedidos/types'
import { cn } from '@/shared/utils/cn'

const COLORES: Record<EstadoPedido, string> = {
  PENDIENTE: 'bg-amber-100 text-amber-800 ring-amber-300',
  EN_PREPARACION: 'bg-sky-100 text-sky-800 ring-sky-300',
  ENTREGADO: 'bg-emerald-100 text-emerald-800 ring-emerald-300',
  CANCELADO: 'bg-stone-200 text-stone-700 ring-stone-300',
}

export function BadgeEstado({ estado }: { estado: EstadoPedido }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        COLORES[estado],
      )}
    >
      {ETIQUETA_ESTADO[estado]}
    </span>
  )
}
