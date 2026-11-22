import { Link, Navigate, useNavigate } from 'react-router-dom'
import { CheckoutForm, type DatosCheckout } from '@/features/pedidos/components/CheckoutForm'
import { useCrearPedido } from '@/features/pedidos/hooks/usePedidos'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { Card } from '@/shared/ui/Card'
import { formatearPrecio } from '@/shared/utils/format'
import { useCartStore } from '@/store/cartStore'

export function CheckoutPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const vaciar = useCartStore((s) => s.vaciar)
  const crearPedido = useCrearPedido()
  const navigate = useNavigate()

  if (items.length === 0 && !crearPedido.isSuccess) return <Navigate to="/carrito" replace />

  const confirmar = async (datos: DatosCheckout) => {
    const pedido = await crearPedido
      .mutateAsync({
        items: items.map((i) => ({ producto_id: i.producto_id, cantidad: i.cantidad })),
        forma_pago: datos.forma_pago,
        direccion_entrega: datos.direccion_entrega.trim(),
        notas: datos.notas.trim() || null,
      })
      .catch(() => null) // el error se muestra con crearPedido.error
    if (pedido) {
      vaciar()
      navigate('/mis-pedidos', { replace: true, state: { pedidoCreado: pedido.id } })
    }
  }

  return (
    <>
      <EncabezadoPagina titulo="Confirmar pedido" descripcion="Indicá dónde lo entregamos y cómo vas a pagar." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-6">
          {crearPedido.isError && (
            <div className="mb-5">
              <Alerta tipo="error">
                <strong>No se pudo crear el pedido.</strong> {handleApiError(crearPedido.error)}
                <br />
                <Link to="/carrito" className="underline">
                  Revisar carrito
                </Link>
              </Alerta>
            </div>
          )}
          <CheckoutForm onConfirmar={confirmar} />
        </Card>
        <Card className="h-fit space-y-3 p-6">
          <h2 className="text-lg font-semibold">Tu pedido</h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.producto_id} className="flex justify-between gap-3 text-stone-600">
                <span>
                  {i.cantidad} × {i.nombre}
                </span>
                <span>{formatearPrecio(i.precio_unitario * i.cantidad)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-stone-200 pt-3">
            <span className="font-medium">Total</span>
            <span className="text-2xl font-bold">{formatearPrecio(total)}</span>
          </div>
        </Card>
      </div>
    </>
  )
}
