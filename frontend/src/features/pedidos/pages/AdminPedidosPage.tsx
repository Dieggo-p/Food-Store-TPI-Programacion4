import type { ColumnDef, PaginationState } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PedidoDetalleModal } from '@/features/pedidos/components/PedidoDetalleModal'
import { PedidosTable } from '@/features/pedidos/components/PedidosTable'
import { useCambiarEstadoPedido, usePedidos } from '@/features/pedidos/hooks/usePedidos'
import {
  ESTADOS_PEDIDO,
  ETIQUETA_ESTADO,
  ETIQUETA_FORMA_PAGO,
  TRANSICIONES,
  type EstadoPedido,
  type Pedido,
} from '@/features/pedidos/types'
import { useUsuarios } from '@/features/usuarios/hooks/useUsuarios'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { EstadoError } from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { BadgeEstado } from '@/shared/ui/BadgeEstado'
import { Button } from '@/shared/ui/Button'
import { Select } from '@/shared/ui/Input'
import { formatearFecha, formatearPrecio } from '@/shared/utils/format'

const POR_PAGINA = 10

const ACCION: Record<EstadoPedido, { texto: string; variante: 'primary' | 'success' | 'danger' }> = {
  EN_PREPARACION: { texto: 'Preparar', variante: 'primary' },
  ENTREGADO: { texto: 'Entregar', variante: 'success' },
  CANCELADO: { texto: 'Cancelar', variante: 'danger' },
  PENDIENTE: { texto: 'Pendiente', variante: 'primary' },
}

export function AdminPedidosPage() {
  const [params, setParams] = useSearchParams()
  const estadoParam = params.get('estado')
  const estado = ESTADOS_PEDIDO.find((e) => e === estadoParam)

  const [paginacion, setPaginacion] = useState<PaginationState>({ pageIndex: 0, pageSize: POR_PAGINA })
  const [detalle, setDetalle] = useState<Pedido | null>(null)
  const [aCancelar, setACancelar] = useState<Pedido | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const pedidos = usePedidos({
    skip: paginacion.pageIndex * paginacion.pageSize,
    limit: paginacion.pageSize,
    ...(estado ? { estado } : {}),
  })
  const usuarios = useUsuarios()
  const cambiarEstado = useCambiarEstadoPedido()

  const clientes = useMemo(() => new Map((usuarios.data ?? []).map((u) => [u.id, u])), [usuarios.data])
  const nombreCliente = useMemo(
    () => (id: number) => {
      const u = clientes.get(id)
      return u ? `${u.full_name} (@${u.username})` : `Usuario #${id}`
    },
    [clientes],
  )

  const ejecutar = (pedido: Pedido, nuevo: EstadoPedido) => {
    cambiarEstado.mutate(
      { id: pedido.id, estado: nuevo },
      {
        onSuccess: (p) => {
          setAviso(`Pedido #${p.id} → ${ETIQUETA_ESTADO[p.estado]}${nuevo === 'CANCELADO' ? ' (stock restituido)' : ''}.`)
          setACancelar(null)
        },
        onError: () => setACancelar(null),
      },
    )
  }

  const columnas = useMemo<ColumnDef<Pedido>[]>(
    () => [
      { accessorKey: 'id', header: '#', cell: ({ getValue }) => <span className="font-semibold">#{getValue<number>()}</span> },
      {
        accessorKey: 'created_at',
        header: 'Fecha',
        cell: ({ getValue }) => <span className="text-stone-500">{formatearFecha(getValue<string>())}</span>,
      },
      {
        id: 'cliente',
        header: 'Cliente',
        cell: ({ row }) => {
          const u = clientes.get(row.original.usuario_id)
          return (
            <div className="leading-tight">
              <p className="font-medium text-stone-900">{u?.full_name ?? `Usuario #${row.original.usuario_id}`}</p>
              {u && <p className="text-xs text-stone-400">@{u.username}</p>}
            </div>
          )
        },
      },
      {
        id: 'detalle',
        header: 'Ítems / pago',
        cell: ({ row }) => (
          <div className="leading-tight">
            <p>{row.original.items.reduce((a, i) => a + i.cantidad, 0)} ítem(s)</p>
            <p className="text-xs text-stone-400">{ETIQUETA_FORMA_PAGO[row.original.forma_pago]}</p>
          </div>
        ),
      },
      {
        accessorKey: 'total',
        header: 'Total',
        cell: ({ getValue }) => <span className="font-semibold">{formatearPrecio(getValue<number>())}</span>,
      },
      { accessorKey: 'estado', header: 'Estado', cell: ({ row }) => <BadgeEstado estado={row.original.estado} /> },
      {
        id: 'acciones',
        header: 'Acciones',
        cell: ({ row }) => {
          const p = row.original
          const enCurso = cambiarEstado.isPending && cambiarEstado.variables.id === p.id
          return (
            <div className="flex gap-1.5">
              <Button variante="ghost" tamano="sm" onClick={() => setDetalle(p)}>
                Ver
              </Button>
              {TRANSICIONES[p.estado].map((siguiente) => (
                <Button
                  key={siguiente}
                  tamano="sm"
                  variante={ACCION[siguiente].variante}
                  disabled={cambiarEstado.isPending}
                  cargando={enCurso && cambiarEstado.variables.estado === siguiente}
                  onClick={() => (siguiente === 'CANCELADO' ? setACancelar(p) : ejecutar(p, siguiente))}
                >
                  {ACCION[siguiente].texto}
                </Button>
              ))}
            </div>
          )
        },
      },
    ],
    [clientes, cambiarEstado],
  )

  return (
    <>
      <EncabezadoPagina
        titulo="Pedidos"
        descripcion="Avanzá o cancelá pedidos según la máquina de estados."
        acciones={
          <div className="w-56">
            <Select
              aria-label="Filtrar por estado"
              value={estado ?? ''}
              onChange={(e) => {
                setParams(e.target.value ? { estado: e.target.value } : {})
                setPaginacion((p) => ({ ...p, pageIndex: 0 }))
              }}
            >
              <option value="">Todos los estados</option>
              {ESTADOS_PEDIDO.map((e) => (
                <option key={e} value={e}>
                  {ETIQUETA_ESTADO[e]}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      {aviso && (
        <div className="mb-4">
          <Alerta tipo="exito">{aviso}</Alerta>
        </div>
      )}
      {cambiarEstado.isError && (
        <div className="mb-4">
          <Alerta tipo="error">{handleApiError(cambiarEstado.error)}</Alerta>
        </div>
      )}

      {pedidos.isLoading ? (
        <SkeletonFilas />
      ) : pedidos.isError ? (
        <EstadoError error={pedidos.error} onReintentar={() => void pedidos.refetch()} />
      ) : (
        <PedidosTable
          pedidos={pedidos.data?.items ?? []}
          columnas={columnas}
          total={pedidos.data?.total ?? 0}
          paginacion={paginacion}
          onPaginacion={setPaginacion}
        />
      )}

      <PedidoDetalleModal
        pedidoId={detalle?.id ?? null}
        cliente={detalle ? nombreCliente(detalle.usuario_id) : undefined}
        onCerrar={() => setDetalle(null)}
      />
      <ConfirmDialog
        abierto={aCancelar !== null}
        titulo="Cancelar pedido"
        mensaje={
          <>
            ¿Cancelar el pedido <strong>#{aCancelar?.id}</strong>? Se restituirá el stock de sus productos. Esta acción
            no se puede deshacer.
          </>
        }
        textoConfirmar="Sí, cancelar"
        peligroso
        cargando={cambiarEstado.isPending}
        onConfirmar={() => aCancelar && ejecutar(aCancelar, 'CANCELADO')}
        onCancelar={() => setACancelar(null)}
      />
    </>
  )
}
