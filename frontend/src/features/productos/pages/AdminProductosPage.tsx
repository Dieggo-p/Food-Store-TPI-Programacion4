import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { useCategorias } from '@/features/categorias/hooks/useCategorias'
import { ImagenProducto } from '@/features/productos/components/ImagenProducto'
import { ProductoForm } from '@/features/productos/components/ProductoForm'
import { StockForm } from '@/features/productos/components/StockForm'
import {
  useActualizarProducto,
  useActualizarStock,
  useCrearProducto,
  useEliminarProducto,
  useProductos,
} from '@/features/productos/hooks/useProductos'
import type { ProductoCreate, ProductoRead, ProductoStockUpdate } from '@/features/productos/types'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { EstadoError } from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import { TablaDatos } from '@/shared/components/TablaDatos'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Modal } from '@/shared/ui/Modal'
import { formatearPrecio } from '@/shared/utils/format'

type EstadoModal =
  | { modo: 'crear' }
  | { modo: 'editar'; producto: ProductoRead }
  | { modo: 'stock'; producto: ProductoRead }
  | null

export function AdminProductosPage() {
  // El panel pide hasta 100 productos y pagina del lado del cliente con TanStack Table.
  const productos = useProductos({ skip: 0, limit: 100 })
  const categorias = useCategorias()
  const crear = useCrearProducto()
  const actualizar = useActualizarProducto()
  const actualizarStock = useActualizarStock()
  const eliminar = useEliminarProducto()

  const [modal, setModal] = useState<EstadoModal>(null)
  const [aEliminar, setAEliminar] = useState<ProductoRead | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)

  const errorModal =
    modal?.modo === 'crear' ? crear.error : modal?.modo === 'editar' ? actualizar.error : actualizarStock.error

  const cerrarModal = () => {
    setModal(null)
    crear.reset()
    actualizar.reset()
    actualizarStock.reset()
  }

  const guardarProducto = async (datos: ProductoCreate) => {
    try {
      if (modal?.modo === 'editar') {
        await actualizar.mutateAsync({ id: modal.producto.id, datos })
        setAviso(`Producto "${datos.nombre}" actualizado.`)
      } else {
        await crear.mutateAsync(datos)
        setAviso(`Producto "${datos.nombre}" creado.`)
      }
      cerrarModal()
    } catch {
      // se muestra en el modal
    }
  }

  const guardarStock = async (datos: ProductoStockUpdate) => {
    if (modal?.modo !== 'stock') return
    try {
      const actualizado = await actualizarStock.mutateAsync({ id: modal.producto.id, datos })
      setAviso(`Stock de "${actualizado.nombre}": ${actualizado.stock} unidades.`)
      cerrarModal()
    } catch {
      // se muestra en el modal
    }
  }

  const columnas = useMemo<ColumnDef<ProductoRead>[]>(
    () => [
      {
        id: 'imagen',
        header: '',
        enableSorting: false,
        cell: ({ row }) => (
          <ImagenProducto src={row.original.imagen_url} alt={row.original.nombre} className="size-11 rounded-lg text-base" />
        ),
      },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
        cell: ({ getValue }) => <span className="font-medium text-stone-900">{getValue<string>()}</span>,
      },
      {
        id: 'categoria',
        header: 'Categoría',
        accessorFn: (p) => p.categoria.nombre,
        cell: ({ row }) => (
          <span>
            {row.original.categoria.nombre}
            {!row.original.categoria.activo && <span className="ml-1 text-xs text-red-500">(baja)</span>}
          </span>
        ),
      },
      {
        accessorKey: 'precio_base',
        header: 'Precio',
        cell: ({ getValue }) => formatearPrecio(getValue<number>()),
      },
      {
        accessorKey: 'stock',
        header: 'Stock',
        cell: ({ getValue }) => {
          const stock = getValue<number>()
          return <Badge tono={stock === 0 ? 'rojo' : stock < 5 ? 'naranja' : 'verde'}>{stock}</Badge>
        },
      },
      {
        accessorKey: 'disponible',
        header: 'Disponible',
        cell: ({ getValue }) => (getValue<boolean>() ? <Badge tono="verde">Sí</Badge> : <Badge tono="gris">No</Badge>),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex gap-1.5">
            <Button variante="secondary" tamano="sm" onClick={() => setModal({ modo: 'stock', producto: row.original })}>
              Stock
            </Button>
            <Button variante="secondary" tamano="sm" onClick={() => setModal({ modo: 'editar', producto: row.original })}>
              Editar
            </Button>
            <Button variante="ghostDanger" tamano="sm" onClick={() => setAEliminar(row.original)}>
              Eliminar
            </Button>
          </div>
        ),
      },
    ],
    [],
  )

  const tituloModal =
    modal?.modo === 'crear' ? 'Nuevo producto' : modal?.modo === 'editar' ? 'Editar producto' : 'Stock y disponibilidad'

  return (
    <>
      <EncabezadoPagina
        titulo="Productos"
        descripcion="ABM de productos, stock y disponibilidad."
        acciones={
          <Button onClick={() => setModal({ modo: 'crear' })} disabled={!categorias.data}>
            + Nuevo producto
          </Button>
        }
      />

      {aviso && (
        <div className="mb-4">
          <Alerta tipo="exito">{aviso}</Alerta>
        </div>
      )}
      {eliminar.isError && (
        <div className="mb-4">
          <Alerta tipo="error">{handleApiError(eliminar.error)}</Alerta>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs">
          <Input placeholder="Filtrar por nombre o categoría…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        </div>
        {productos.data && productos.data.total > 100 && (
          <p className="text-xs text-stone-500">Mostrando 100 de {productos.data.total} productos.</p>
        )}
      </div>

      {productos.isLoading ? (
        <SkeletonFilas />
      ) : productos.isError ? (
        <EstadoError error={productos.error} onReintentar={() => void productos.refetch()} />
      ) : (
        <TablaDatos datos={productos.data?.items ?? []} columnas={columnas} filtroGlobal={busqueda} />
      )}

      <Modal abierto={modal !== null} titulo={tituloModal} onCerrar={cerrarModal} ancho={modal?.modo === 'stock' ? 'sm' : 'lg'}>
        {errorModal && (
          <div className="mb-4">
            <Alerta tipo="error">{handleApiError(errorModal)}</Alerta>
          </div>
        )}
        {modal?.modo === 'stock' ? (
          <StockForm key={modal.producto.id} producto={modal.producto} onGuardar={guardarStock} onCancelar={cerrarModal} />
        ) : modal ? (
          <ProductoForm
            key={modal.modo === 'editar' ? modal.producto.id : 'nuevo'}
            inicial={modal.modo === 'editar' ? modal.producto : undefined}
            categorias={categorias.data ?? []}
            onGuardar={guardarProducto}
            onCancelar={cerrarModal}
          />
        ) : null}
      </Modal>

      <ConfirmDialog
        abierto={aEliminar !== null}
        titulo="Eliminar producto"
        mensaje={
          <>
            ¿Dar de baja <strong>{aEliminar?.nombre}</strong>? Dejará de mostrarse en el catálogo. Los pedidos
            anteriores conservan su información.
          </>
        }
        textoConfirmar="Dar de baja"
        peligroso
        cargando={eliminar.isPending}
        onConfirmar={() => {
          if (!aEliminar) return
          const nombre = aEliminar.nombre
          eliminar.mutate(aEliminar.id, {
            onSuccess: () => {
              setAviso(`Producto "${nombre}" dado de baja.`)
              setAEliminar(null)
            },
            onError: () => setAEliminar(null),
          })
        }}
        onCancelar={() => setAEliminar(null)}
      />
    </>
  )
}
