import { Link } from 'react-router-dom'
import { Card } from '@/shared/ui/Card'

export function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-md">
      <Card className="p-10 text-center">
        <p className="text-5xl" aria-hidden>
          🔒
        </p>
        <h1 className="mt-4 text-3xl font-bold">Sin permiso</h1>
        <p className="mt-2 text-sm text-stone-500">No tenés permisos para acceder a esta sección.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all hover:bg-brand-700 hover:shadow-md"
        >
          Volver al inicio
        </Link>
      </Card>
    </div>
  )
}
