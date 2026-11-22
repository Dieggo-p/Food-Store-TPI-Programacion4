import { ETIQUETA_FORMA_PAGO, type Pedido } from '@/features/pedidos/types'
import { BadgeEstado } from '@/shared/ui/BadgeEstado'
import { formatearFecha, formatearPrecio } from '@/shared/utils/format'

interface PedidoDetalleProps {
  pedido: Pedido
  cliente?: string
}

/** Detalle de un pedido con sus líneas (inmutables: nombre y precio copiados). */
export function PedidoDetalle({ pedido, cliente }: PedidoDetalleProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BadgeEstado estado={pedido.estado} />
        <span className="text-xs text-stone-500">
          Creado {formatearFecha(pedido.created_at)} · Actualizado {formatearFecha(pedido.updated_at)}
        </span>
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {cliente && (
          <div>
            <dt className="text-stone-500">Cliente</dt>
            <dd className="font-medium">{cliente}</dd>
          </div>
        )}
        <div>
          <dt className="text-stone-500">Forma de pago</dt>
          <dd className="font-medium">{ETIQUETA_FORMA_PAGO[pedido.forma_pago]}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-stone-500">Dirección de entrega</dt>
          <dd className="font-medium">{pedido.direccion_entrega}</dd>
        </div>
        {pedido.notas && (
          <div className="sm:col-span-2">
            <dt className="text-stone-500">Notas</dt>
            <dd className="font-medium">{pedido.notas}</dd>
          </div>
        )}
      </dl>

      <table className="w-full text-sm">
        <thead className="border-b border-stone-200 text-left text-xs uppercase text-stone-500">
          <tr>
            <th className="py-2">Producto</th>
            <th className="py-2 text-right">Precio</th>
            <th className="py-2 text-right">Cant.</th>
            <th className="py-2 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {pedido.items.map((linea) => (
            <tr key={linea.producto_id}>
              <td className="py-2">{linea.nombre_producto}</td>
              <td className="py-2 text-right">{formatearPrecio(linea.precio_unitario)}</td>
              <td className="py-2 text-right">{linea.cantidad}</td>
              <td className="py-2 text-right font-medium">{formatearPrecio(linea.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-stone-300">
            <td colSpan={3} className="py-3 text-right font-semibold">
              Total
            </td>
            <td className="py-3 text-right text-lg font-bold">{formatearPrecio(pedido.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
