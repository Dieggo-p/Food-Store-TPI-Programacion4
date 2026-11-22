import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { CategoriaForm } from '@/features/categorias/components/CategoriaForm'
import {
  useActualizarCategoria,
  useCategorias,
  useCrearCategoria,
  useEliminarCategoria,
} from '@/features/categorias/hooks/useCategorias'
import type { CategoriaCreate, CategoriaRead } from '@/features/categorias/types'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { EstadoError } from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import { TablaDatos } from '@/shared/components/TablaDatos'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { Modal } from '@/shared/ui/Modal'

type EstadoModal = { modo: 'crear' } | { modo: 'editar'; categoria: CategoriaRead } | null

export function AdminCategoriasPage() {
  const categorias = useCategorias()
  const crear = useCrearCategoria()
  const actualizar = useActualizarCategoria()
  const eliminar = useEliminarCategoria()

  const [modal, setModal] = useState<EstadoModal>(null)
  const [aEliminar, setAEliminar] = useState<CategoriaRead | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)

  const errorGuardado = modal?.modo === 'editar' ? actualizar.error : crear.error

  const cerrarModal = () => {
    setModal(null)
    crear.reset()
    actualizar.reset()
  }

  const guardar = async (datos: CategoriaCreate) => {
    try {
      if (modal?.modo === 'editar') {
        await actualizar.mutateAsync({ id: modal.categoria.id, datos })
        setAviso(`Categoría "${datos.nombre}" actualizada.`)
      } else {
        await crear.mutateAsync(datos)
        setAviso(`Categoría "${datos.nombre}" creada.`)
      }
      cerrarModal()
    } catch {
      // el mensaje se muestra dentro del modal
    }
  }

  const columnas = useMemo<ColumnDef<CategoriaRead>[]>(
    () => [
      { accessorKey: 'id', header: 'ID' },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
        cell: ({ getValue }) => <span className="font-medium text-stone-900">{getValue<string>()}</span>,
      },
      {
        accessorKey: 'descripcion',
        header: 'Descripción',
        enableSorting: false,
        cell: ({ getValue }) => (
          <span className="block max-w-md truncate text-stone-500">{getValue<string | null>() ?? '—'}</span>
        ),
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button variante="secondary" tamano="sm" onClick={() => setModal({ modo: 'editar', categoria: row.original })}>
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

  return (
    <>
      <EncabezadoPagina
        titulo="Categorías"
        descripcion="Alta, edición y baja lógica de categorías."
        acciones={<Button onClick={() => setModal({ modo: 'crear' })}>+ Nueva categoría</Button>}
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

      <div className="mb-4 max-w-xs">
        <Input placeholder="Filtrar categorías…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>

      {categorias.isLoading ? (
        <SkeletonFilas />
      ) : categorias.isError ? (
        <EstadoError error={categorias.error} onReintentar={() => void categorias.refetch()} />
      ) : (
        <TablaDatos datos={categorias.data ?? []} columnas={columnas} filtroGlobal={busqueda} />
      )}

      <Modal
        abierto={modal !== null}
        titulo={modal?.modo === 'editar' ? 'Editar categoría' : 'Nueva categoría'}
        onCerrar={cerrarModal}
      >
        {errorGuardado && (
          <div className="mb-4">
            <Alerta tipo="error">{handleApiError(errorGuardado)}</Alerta>
          </div>
        )}
        {modal && (
          <CategoriaForm
            key={modal.modo === 'editar' ? modal.categoria.id : 'nueva'}
            inicial={modal.modo === 'editar' ? modal.categoria : undefined}
            onGuardar={guardar}
            onCancelar={cerrarModal}
          />
        )}
      </Modal>

      <ConfirmDialog
        abierto={aEliminar !== null}
        titulo="Eliminar categoría"
        mensaje={
          <>
            <p>
              ¿Dar de baja la categoría <strong>{aEliminar?.nombre}</strong>?
            </p>
            <p className="mt-2 text-xs text-stone-500">
              La baja es lógica: el nombre sigue reservado y sus productos no se ocultan. Para retirarlos del catálogo,
              dalos de baja desde Productos.
            </p>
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
              setAviso(`Categoría "${nombre}" dada de baja.`)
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
