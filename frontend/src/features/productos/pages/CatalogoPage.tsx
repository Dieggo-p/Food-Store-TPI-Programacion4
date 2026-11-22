import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { ProductoCard } from '@/features/productos/components/ProductoCard'
import { useProductos } from '@/features/productos/hooks/useProductos'
import type { FiltrosProductos } from '@/features/productos/types'
import { EstadoError } from '@/shared/components/EstadoError'
import { EstadoVacio } from '@/shared/components/EstadoVacio'
import { Paginacion } from '@/shared/components/Paginacion'
import { SkeletonGrilla } from '@/shared/components/Skeleton'
import { Button } from '@/shared/ui/Button'
import { cn } from '@/shared/utils/cn'

const POR_PAGINA = 8

export function CatalogoPage() {
  // Los filtros viven en la URL: sobreviven a recargas y se pueden compartir.
  const [params, setParams] = useSearchParams()
  const pagina = Math.max(0, Number(params.get('pagina') ?? '1') - 1)
  const search = params.get('q') ?? ''
  const categoriaParam = params.get('categoria')
  const categoriaId = categoriaParam ? Number(categoriaParam) : undefined

  const [texto, setTexto] = useState(search)

  const filtros: FiltrosProductos = {
    skip: pagina * POR_PAGINA, // skip = página × limit (paginado en el servidor)
    limit: POR_PAGINA,
    ...(search ? { search } : {}),
    ...(categoriaId ? { categoria_id: categoriaId } : {}),
  }

  const productos = useProductos(filtros)
  const categorias = useCategorias()

  const actualizar = (cambios: Record<string, string | null>) => {
    const nuevos = new URLSearchParams(params)
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor === null || valor === '') nuevos.delete(clave)
      else nuevos.set(clave, valor)
    }
    setParams(nuevos)
  }

  const buscar = (e: FormEvent) => {
    e.preventDefault()
    actualizar({ q: texto.trim(), pagina: null })
  }

  const limpiar = () => {
    setTexto('')
    setParams(new URLSearchParams())
  }

  const total = productos.data?.total ?? 0
  const totalPaginas = Math.ceil(total / POR_PAGINA)
  const hayFiltros = Boolean(search || categoriaId)

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-amber-500 px-6 py-10 text-white sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-100">Pedí online</p>
        <h1 className="mt-2 max-w-xl font-display text-4xl font-bold text-white sm:text-5xl">
          Comida casera, directo a tu puerta.
        </h1>
        <form onSubmit={buscar} className="mt-6 flex max-w-xl gap-2" role="search">
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por nombre… (ej: pizza)"
            aria-label="Buscar productos"
            className="w-full rounded-xl border-0 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 focus:ring-2 focus:ring-stone-900"
          />
          <Button type="submit" tamano="lg" variante="dark">
            Buscar
          </Button>
        </form>
      </section>

      <div className="flex flex-wrap items-center gap-2" aria-label="Filtrar por categoría">
        <FiltroChip activo={!categoriaId} onClick={() => actualizar({ categoria: null, pagina: null })}>
          Todas
        </FiltroChip>
        {categorias.data?.map((c) => (
          <FiltroChip
            key={c.id}
            activo={categoriaId === c.id}
            onClick={() => actualizar({ categoria: String(c.id), pagina: null })}
          >
            {c.nombre}
          </FiltroChip>
        ))}
        {hayFiltros && (
          <button type="button" onClick={limpiar} className="ml-auto text-sm text-stone-500 underline hover:text-stone-800">
            Limpiar filtros
          </button>
        )}
      </div>

      {search && (
        <p className="text-sm text-stone-500">
          Resultados para <strong className="text-stone-800">“{search}”</strong>
        </p>
      )}

      {productos.isLoading ? (
        <SkeletonGrilla cantidad={POR_PAGINA} />
      ) : productos.isError ? (
        <EstadoError error={productos.error} onReintentar={() => void productos.refetch()} />
      ) : productos.data && productos.data.items.length === 0 ? (
        <EstadoVacio
          icono="🔍"
          titulo="No encontramos productos"
          descripcion={hayFiltros ? 'Probá con otra búsqueda o categoría.' : 'Todavía no hay productos cargados.'}
          accion={
            hayFiltros ? (
              <Button variante="secondary" onClick={limpiar}>
                Ver todo el catálogo
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className={cn('space-y-8 transition-opacity', productos.isPlaceholderData && 'opacity-60')}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {productos.data?.items.map((p) => <ProductoCard key={p.id} producto={p} />)}
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            totalItems={total}
            onCambiar={(p) => {
              actualizar({ pagina: p === 0 ? null : String(p + 1) })
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        </div>
      )}
    </div>
  )
}

function FiltroChip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={cn(
        'rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition-all duration-150 active:scale-[0.97]',
        activo
          ? 'bg-stone-900 text-white ring-stone-900 hover:bg-black'
          : 'bg-white text-stone-700 ring-stone-300 hover:bg-stone-100 hover:text-stone-950 hover:ring-stone-500',
      )}
    >
      {children}
    </button>
  )
}
