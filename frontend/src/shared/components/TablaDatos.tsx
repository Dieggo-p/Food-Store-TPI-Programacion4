import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table'
import { useState } from 'react'
import { Paginacion } from '@/shared/components/Paginacion'

interface TablaDatosProps<T> {
  datos: T[]
  columnas: ColumnDef<T>[]
  /** Texto de búsqueda global (filtra en el cliente). */
  filtroGlobal?: string
  tamanoPagina?: number
  mensajeVacio?: string
}

/**
 * Tabla genérica con TanStack Table: ordenamiento, filtro global y
 * paginación del lado del cliente. La usan los ABM del panel de administración.
 */
export function TablaDatos<T>({
  datos,
  columnas,
  filtroGlobal = '',
  tamanoPagina = 10,
  mensajeVacio = 'No hay registros para mostrar.',
}: TablaDatosProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([])

  const tabla = useReactTable({
    data: datos,
    columns: columnas,
    state: { sorting, globalFilter: filtroGlobal },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: tamanoPagina } },
    autoResetPageIndex: true,
  })

  const filas = tabla.getRowModel().rows

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-stone-200">
        <table className="min-w-full divide-y divide-stone-200 text-sm">
          <thead className="bg-stone-50">
            {tabla.getHeaderGroups().map((grupo) => (
              <tr key={grupo.id}>
                {grupo.headers.map((header) => {
                  const ordenable = header.column.getCanSort()
                  const orden = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-500"
                    >
                      {header.isPlaceholder ? null : ordenable ? (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 uppercase hover:text-stone-800"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <span aria-hidden>{orden === 'asc' ? '▲' : orden === 'desc' ? '▼' : '↕'}</span>
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filas.length === 0 ? (
              <tr>
                <td colSpan={columnas.length} className="px-4 py-10 text-center text-stone-500">
                  {mensajeVacio}
                </td>
              </tr>
            ) : (
              filas.map((fila) => (
                <tr key={fila.id} className="hover:bg-stone-50/70">
                  {fila.getVisibleCells().map((celda) => (
                    <td key={celda.id} className="whitespace-nowrap px-4 py-3 align-middle">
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
        pagina={tabla.getState().pagination.pageIndex}
        totalPaginas={tabla.getPageCount()}
        totalItems={tabla.getFilteredRowModel().rows.length}
        onCambiar={(p) => tabla.setPageIndex(p)}
      />
    </div>
  )
}
