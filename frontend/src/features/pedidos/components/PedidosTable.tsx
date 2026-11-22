import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from '@tanstack/react-table'
import type { Pedido } from '@/features/pedidos/types'
import { Paginacion } from '@/shared/components/Paginacion'

interface PedidosTableProps {
  pedidos: Pedido[]
  columnas: ColumnDef<Pedido>[]
  total: number
  paginacion: PaginationState
  onPaginacion: (p: PaginationState) => void
}

/** Tabla de pedidos con TanStack Table y paginación del lado del servidor (skip/limit). */
export function PedidosTable({ pedidos, columnas, total, paginacion, onPaginacion }: PedidosTableProps) {
  const tabla = useReactTable({
    data: pedidos,
    columns: columnas,
    manualPagination: true,
    rowCount: total,
    state: { pagination: paginacion },
    onPaginationChange: (updater) => onPaginacion(typeof updater === 'function' ? updater(paginacion) : updater),
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-stone-200">
        <table className="min-w-full divide-y divide-stone-200 text-sm">
          <thead className="bg-stone-50">
            {tabla.getHeaderGroups().map((grupo) => (
              <tr key={grupo.id}>
                {grupo.headers.map((h) => (
                  <th key={h.id} className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-500">
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-stone-100">
            {tabla.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columnas.length} className="px-4 py-10 text-center text-stone-500">
                  No hay pedidos para mostrar.
                </td>
              </tr>
            ) : (
              tabla.getRowModel().rows.map((fila) => (
                <tr key={fila.id} className="hover:bg-stone-50/70">
                  {fila.getVisibleCells().map((celda) => (
                    <td key={celda.id} className="whitespace-nowrap px-3 py-3">
                      {flexRender(celda.column.columnDef.cell, celda.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Paginacion
        pagina={paginacion.pageIndex}
        totalPaginas={tabla.getPageCount()}
        totalItems={total}
        onCambiar={(p) => tabla.setPageIndex(p)}
      />
    </div>
  )
}
