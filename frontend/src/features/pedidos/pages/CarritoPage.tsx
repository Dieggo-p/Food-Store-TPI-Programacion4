import { Link } from 'react-router-dom'
import { ImagenProducto } from '@/features/productos/components/ImagenProducto'
import { EstadoVacio } from '@/shared/components/EstadoVacio'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { formatearPrecio } from '@/shared/utils/format'
import { useCartStore, type ItemCarrito } from '@/store/cartStore'

export function CarritoPage() {
  const items = useCartStore((s) => s.items)
  const total = useCartStore((s) => s.total())
  const vaciar = useCartStore((s) => s.vaciar)

  if (items.length === 0) {
    return (
      <>
        <EncabezadoPagina titulo="Tu carrito" />
        <EstadoVacio
          icono="🛒"
          titulo="Tu carrito está vacío"
          descripcion="Agregá productos desde el catálogo para armar tu pedido."
          accion={
            <Link to="/" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md">
              Ir al catálogo
            </Link>
          }
        />
      </>
    )
  }

  return (
    <>
      <EncabezadoPagina
        titulo="Tu carrito"
        descripcion="El carrito se guarda en este navegador aunque recargues la página."
        acciones={
          <Button variante="ghostDanger" tamano="sm" onClick={vaciar}>
            Vaciar carrito
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="divide-y divide-stone-100">
          {items.map((item) => (
            <FilaCarrito key={item.producto_id} item={item} />
          ))}
        </Card>

        <Card className="h-fit space-y-4 p-6">
          <h2 className="text-xl font-semibold">Resumen</h2>
          <dl className="space-y-2 text-sm">
            {items.map((i) => (
              <div key={i.producto_id} className="flex justify-between gap-3 text-stone-600">
                <dt className="truncate">
                  {i.cantidad} × {i.nombre}
                </dt>
                <dd>{formatearPrecio(i.precio_unitario * i.cantidad)}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-baseline justify-between border-t border-stone-200 pt-4">
            <span className="font-medium">Total</span>
            <span className="text-2xl font-bold">{formatearPrecio(total)}</span>
          </div>
          <p className="text-xs text-stone-400">El precio y el stock se confirman al crear el pedido.</p>
          <Link
            to="/checkout"
            className="block rounded-lg bg-brand-600 px-4 py-3 text-center font-medium text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md active:scale-[0.99]"
          >
            Continuar con el pedido
          </Link>
          <Link to="/" className="block text-center text-sm text-stone-500 transition-colors hover:text-stone-900 hover:underline">
            Seguir comprando
          </Link>
        </Card>
      </div>
    </>
  )
}

const BOTON_CANTIDAD =
  'px-3 py-1.5 text-lg transition-colors hover:bg-brand-50 hover:text-brand-700 active:bg-brand-100 ' +
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-inherit'

function FilaCarrito({ item }: { item: ItemCarrito }) {
  const quitar = useCartStore((s) => s.quitar)
  const cambiarCantidad = useCartStore((s) => s.cambiarCantidad)

  return (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <ImagenProducto src={item.imagen_url} alt={item.nombre} className="size-20 rounded-xl" />
      <div className="min-w-40 flex-1">
        <p className="font-semibold">{item.nombre}</p>
        <p className="text-sm text-stone-500">{formatearPrecio(item.precio_unitario)} c/u</p>
        <button type="button" onClick={() => quitar(item.producto_id)} className="mt-1 text-xs text-red-600 hover:text-red-700 hover:underline">
          Quitar
        </button>
      </div>
      <div className="flex items-center overflow-hidden rounded-lg ring-1 ring-stone-300">
        <button
          type="button"
          className={BOTON_CANTIDAD}
          onClick={() => cambiarCantidad(item.producto_id, item.cantidad - 1)}
          disabled={item.cantidad <= 1}
          aria-label={`Restar una unidad de ${item.nombre}`}
        >
          −
        </button>
        <span className="w-10 text-center font-medium" aria-live="polite">
          {item.cantidad}
        </span>
        <button
          type="button"
          className={BOTON_CANTIDAD}
          onClick={() => cambiarCantidad(item.producto_id, item.cantidad + 1)}
          disabled={item.cantidad >= item.stock}
          aria-label={`Sumar una unidad de ${item.nombre}`}
        >
          +
        </button>
      </div>
      <p className="w-28 text-right font-semibold">{formatearPrecio(item.precio_unitario * item.cantidad)}</p>
    </div>
  )
}
