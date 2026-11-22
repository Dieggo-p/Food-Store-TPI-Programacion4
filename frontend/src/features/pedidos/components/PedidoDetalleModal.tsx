import { PedidoDetalle } from '@/features/pedidos/components/PedidoDetalle'
import { usePedido } from '@/features/pedidos/hooks/usePedidos'
import { EstadoError } from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import { Modal } from '@/shared/ui/Modal'

interface PedidoDetalleModalProps {
  pedidoId: number | null
  onCerrar: () => void
  cliente?: string
}

/** Pide el detalle con GET /pedidos/{id} (dueño o admin). */
export function PedidoDetalleModal({ pedidoId, onCerrar, cliente }: PedidoDetalleModalProps) {
  const pedido = usePedido(pedidoId)
  return (
    <Modal abierto={pedidoId !== null} titulo={`Pedido #${pedidoId ?? ''}`} onCerrar={onCerrar} ancho="lg">
      {pedido.isLoading ? (
        <SkeletonFilas filas={4} />
      ) : pedido.isError ? (
        <EstadoError error={pedido.error} onReintentar={() => void pedido.refetch()} />
      ) : pedido.data ? (
        <PedidoDetalle pedido={pedido.data} cliente={cliente} />
      ) : null}
    </Modal>
  )
}
