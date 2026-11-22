import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PedidoDetalleModal } from '@/features/pedidos/components/PedidoDetalleModal'
import { useCancelarPedido, usePedidos } from '@/features/pedidos/hooks/usePedidos'
import { ESTADOS_PEDIDO, ETIQUETA_ESTADO, type EstadoPedido, type Pedido } from '@/features/pedidos/types'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { EstadoError } from '@/shared/components/EstadoError'
import { EstadoVacio } from '@/shared/components/EstadoVacio'
import { Paginacion } from '@/shared/components/Paginacion'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { BadgeEstado } from '@/shared/ui/BadgeEstado'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { Select } from '@/shared/ui/Input'
import { formatearFecha, formatearPrecio } from '@/shared/utils/format'

const POR_PAGINA = 10

export function MisPedidosPage() {
  const location = useLocation()
  const pedidoCreado = (location.state as { pedidoCreado?: number } | null)?.pedidoCreado

  const [pagina, setPagina] = useState(0)
  const [estado, setEstado] = useState<EstadoPedido | ''>('')
  const [detalleId, setDetalleId] = useState<number | null>(null)
  const [aCancelar, setACancelar] = useState<Pedido | null>(null)

  const pedidos = usePedidos({ skip: pagina * POR_PAGINA, limit: POR_PAGINA, ...(estado ? { estado } : {}) })
  const cancelar = useCancelarPedido()

  const confirmarCancelacion = () => {
    if (!aCancelar) return
    cancelar.mutate(aCancelar.id, { onSuccess: () => setACancelar(null) })
  }

  const totalPaginas = Math.ceil((pedidos.data?.total ?? 0) / POR_PAGINA)

  return (
    <>
      <EncabezadoPagina
        titulo="Mis pedidos"
        descripcion="Podés cancelar un pedido mientras esté pendiente."
        acciones={
          <div className="w-52">
            <Select
              aria-label="Filtrar por estado"
              value={estado}
              onChange={(e) => {
                setEstado(e.target.value as EstadoPedido | '')
                setPagina(0)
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

      {pedidoCreado && (
        <div className="mb-5">
          <Alerta tipo="exito">
            ¡Listo! Tu pedido <strong>#{pedidoCreado}</strong> fue creado y está pendiente de preparación.
          </Alerta>
        </div>
      )}
      {cancelar.isError && (
        <div className="mb-5">
          <Alerta tipo="error">{handleApiError(cancelar.error)}</Alerta>
        </div>
      )}

      {pedidos.isLoading ? (
        <SkeletonFilas filas={4} />
      ) : pedidos.isError ? (
        <EstadoError error={pedidos.error} onReintentar={() => void pedidos.refetch()} />
      ) : pedidos.data?.items.length === 0 ? (
        <EstadoVacio
          icono="🧾"
          titulo={estado ? 'No hay pedidos con ese estado' : 'Todavía no hiciste pedidos'}
          accion={
            <Link to="/" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md">
              Ver catálogo
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="space-y-3">
            {pedidos.data?.items.map((p) => (
              <Card key={p.id} className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-44 flex-1">
                  <div className="flex items-center gap-3">
                    <h2 className="font-sans text-base font-semibold">Pedido #{p.id}</h2>
                    <BadgeEstado estado={p.estado} />
                  </div>
                  <p className="mt-1 text-sm text-stone-500">
                    {formatearFecha(p.created_at)} · {p.items.reduce((a, i) => a + i.cantidad, 0)} producto(s)
                  </p>
                  <p className="mt-1 truncate text-sm text-stone-500">
                    {p.items.map((i) => `${i.cantidad}× ${i.nombre_producto}`).join(', ')}
                  </p>
                </div>
                <p className="text-xl font-bold">{formatearPrecio(p.total)}</p>
                <div className="flex gap-2">
                  <Button variante="secondary" tamano="sm" onClick={() => setDetalleId(p.id)}>
                    Ver detalle
                  </Button>
                  {p.estado === 'PENDIENTE' && (
                    <Button variante="danger" tamano="sm" onClick={() => setACancelar(p)}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            totalItems={pedidos.data?.total}
            onCambiar={setPagina}
          />
        </div>
      )}

      <PedidoDetalleModal pedidoId={detalleId} onCerrar={() => setDetalleId(null)} />
      <ConfirmDialog
        abierto={aCancelar !== null}
        titulo="Cancelar pedido"
        mensaje={
          <>
            ¿Seguro que querés cancelar el pedido <strong>#{aCancelar?.id}</strong> por{' '}
            {formatearPrecio(aCancelar?.total ?? 0)}? Esta acción no se puede deshacer.
          </>
        }
        textoConfirmar="Sí, cancelar"
        peligroso
        cargando={cancelar.isPending}
        onConfirmar={confirmarCancelacion}
        onCancelar={() => setACancelar(null)}
      />
    </>
  )
}
