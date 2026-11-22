import { Link } from 'react-router-dom'
import { ResumenCard } from '@/features/pedidos/components/ResumenCard'
import { useResumenPedidos } from '@/features/pedidos/hooks/usePedidos'
import { EstadoError } from '@/shared/components/EstadoError'
import { Skeleton } from '@/shared/components/Skeleton'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { Button } from '@/shared/ui/Button'
import { formatearPrecio } from '@/shared/utils/format'

export function AdminResumenPage() {
  const resumen = useResumenPedidos()

  return (
    <>
      <EncabezadoPagina
        titulo="Resumen del negocio"
        descripcion="Indicadores de pedidos en tiempo real."
        acciones={
          <Button variante="secondary" tamano="sm" onClick={() => void resumen.refetch()} cargando={resumen.isFetching}>
            Actualizar
          </Button>
        }
      />
      {resumen.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : resumen.isError ? (
        <EstadoError error={resumen.error} onReintentar={() => void resumen.refetch()} />
      ) : resumen.data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ResumenCard titulo="Pendientes" valor={resumen.data.pendientes} icono="⏳" tono="amber" detalle="Esperando preparación" />
            <ResumenCard titulo="En preparación" valor={resumen.data.en_preparacion} icono="👩‍🍳" tono="sky" />
            <ResumenCard titulo="Entregados" valor={resumen.data.entregados} icono="✅" tono="emerald" />
            <ResumenCard titulo="Cancelados" valor={resumen.data.cancelados} icono="✖️" tono="stone" />
            <ResumenCard titulo="Pedidos de hoy" valor={resumen.data.pedidos_hoy} icono="📅" tono="violet" />
            <ResumenCard
              titulo="Ingresos (entregados)"
              valor={formatearPrecio(resumen.data.ingresos_entregados)}
              icono="💰"
              tono="brand"
              detalle="Suma de pedidos entregados"
            />
          </div>
          {resumen.data.pendientes > 0 && (
            <Link
              to="/admin/pedidos?estado=PENDIENTE"
              className="mt-6 inline-block text-sm font-medium text-brand-700 hover:underline"
            >
              Ver {resumen.data.pendientes} pedido(s) pendiente(s) →
            </Link>
          )}
        </>
      ) : null}
    </>
  )
}
