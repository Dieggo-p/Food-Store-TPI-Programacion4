import type { ProductoRead } from '@/features/productos/types'
import { useCartStore } from '@/store/cartStore'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { formatearPrecio } from '@/shared/utils/format'
import { ImagenProducto } from '@/features/productos/components/ImagenProducto'

interface ProductoCardProps {
  producto: ProductoRead
}

export function ProductoCard({ producto }: ProductoCardProps) {
  const agregar = useCartStore((s) => s.agregar)
  const enCarrito = useCartStore((s) => s.items.find((i) => i.producto_id === producto.id)?.cantidad ?? 0)

  const sinStock = producto.stock <= 0
  const vendible = producto.disponible && !sinStock
  const alTope = enCarrito >= producto.stock

  const textoBoton = !producto.disponible
    ? 'No disponible'
    : sinStock
      ? 'Sin stock'
      : alTope
        ? 'Máximo en carrito'
        : 'Agregar al carrito'

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative">
        <ImagenProducto src={producto.imagen_url} alt={producto.nombre} className="aspect-[4/3] w-full" />
        {!vendible && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60">
            <Badge tono="rojo">{producto.disponible ? 'Sin stock' : 'No disponible'}</Badge>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{producto.categoria.nombre}</p>
        <h3 className="text-lg font-semibold leading-snug">{producto.nombre}</h3>
        {producto.descripcion && <p className="line-clamp-2 text-sm text-stone-500">{producto.descripcion}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="text-xl font-bold text-stone-900">{formatearPrecio(producto.precio_base)}</p>
            <p className="text-xs text-stone-400">
              Stock: {producto.stock}
              {enCarrito > 0 && <span className="text-brand-600"> · {enCarrito} en carrito</span>}
            </p>
          </div>
          <Button
            tamano="sm"
            disabled={!vendible || alTope}
            onClick={() =>
              agregar({
                producto_id: producto.id,
                nombre: producto.nombre,
                precio_unitario: producto.precio_base,
                imagen_url: producto.imagen_url,
                stock: producto.stock,
              })
            }
          >
            {textoBoton}
          </Button>
        </div>
      </div>
    </article>
  )
}
