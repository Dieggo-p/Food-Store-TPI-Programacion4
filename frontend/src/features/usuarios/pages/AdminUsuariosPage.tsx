import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'
import { useActivarUsuario, useDesactivarUsuario, useUsuarios } from '@/features/usuarios/hooks/useUsuarios'
import type { UserPublic } from '@/features/usuarios/types'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { EstadoError } from '@/shared/components/EstadoError'
import { SkeletonFilas } from '@/shared/components/Skeleton'
import { TablaDatos } from '@/shared/components/TablaDatos'
import { EncabezadoPagina } from '@/shared/layout/EncabezadoPagina'
import { Badge } from '@/shared/ui/Badge'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { formatearFecha } from '@/shared/utils/format'
import { useAuthStore } from '@/store/authStore'

export function AdminUsuariosPage() {
  const usuarios = useUsuarios()
  const activar = useActivarUsuario()
  const desactivar = useDesactivarUsuario()
  const idSesion = useAuthStore((s) => s.usuario?.id)
  const [busqueda, setBusqueda] = useState('')

  const error = activar.error ?? desactivar.error
  const procesandoId = activar.isPending ? activar.variables : desactivar.isPending ? desactivar.variables : null

  const columnas = useMemo<ColumnDef<UserPublic>[]>(
    () => [
      {
        accessorKey: 'username',
        header: 'Usuario',
        cell: ({ row }) => (
          <span className="font-medium text-stone-900">
            {row.original.username}
            {row.original.id === idSesion && <span className="ml-1 text-xs text-stone-400">(vos)</span>}
          </span>
        ),
      },
      { accessorKey: 'full_name', header: 'Nombre' },
      { accessorKey: 'email', header: 'Email' },
      {
        accessorKey: 'role',
        header: 'Rol',
        cell: ({ getValue }) => {
          const rol = getValue<string>()
          return <Badge tono={rol === 'admin' ? 'violeta' : 'gris'}>{rol}</Badge>
        },
      },
      {
        id: 'estado',
        header: 'Estado',
        accessorFn: (u) => (u.disabled ? 'Inactivo' : 'Activo'),
        cell: ({ row }) =>
          row.original.disabled ? <Badge tono="rojo">Inactivo</Badge> : <Badge tono="verde">Activo</Badge>,
      },
      {
        accessorKey: 'created_at',
        header: 'Alta',
        cell: ({ getValue }) => <span className="text-stone-500">{formatearFecha(getValue<string>())}</span>,
      },
      {
        id: 'acciones',
        header: 'Acciones',
        enableSorting: false,
        cell: ({ row }) => {
          const u = row.original
          const cargando = procesandoId === u.id
          if (u.disabled) {
            return (
              <Button variante="success" tamano="sm" cargando={cargando} onClick={() => activar.mutate(u.id)}>
                Activar
              </Button>
            )
          }
          // El admin no puede desactivarse a sí mismo: el botón no se muestra en su fila.
          if (u.id === idSesion) return <span className="text-xs text-stone-400">—</span>
          return (
            <Button variante="danger" tamano="sm" cargando={cargando} onClick={() => desactivar.mutate(u.id)}>
              Desactivar
            </Button>
          )
        },
      },
    ],
    [idSesion, procesandoId, activar, desactivar],
  )

  return (
    <>
      <EncabezadoPagina titulo="Usuarios" descripcion="Activá o desactivá cuentas (baja lógica)." />
      {error && (
        <div className="mb-4">
          <Alerta tipo="error">{handleApiError(error)}</Alerta>
        </div>
      )}
      <div className="mb-4 max-w-xs">
        <Input placeholder="Buscar usuario, nombre o email…" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>
      {usuarios.isLoading ? (
        <SkeletonFilas />
      ) : usuarios.isError ? (
        <EstadoError error={usuarios.error} onReintentar={() => void usuarios.refetch()} />
      ) : (
        <TablaDatos datos={usuarios.data ?? []} columnas={columnas} filtroGlobal={busqueda} />
      )}
    </>
  )
}
