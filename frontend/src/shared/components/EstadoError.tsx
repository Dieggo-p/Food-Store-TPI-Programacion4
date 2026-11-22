import { handleApiError } from '@/shared/api/handleApiError'
import { Button } from '@/shared/ui/Button'

interface EstadoErrorProps {
  error: unknown
  onReintentar?: () => void
}

export function EstadoError({ error, onReintentar }: EstadoErrorProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-red-50 px-6 py-10 text-center ring-1 ring-red-200">
      <span className="text-3xl" aria-hidden>
        ⚠️
      </span>
      <p className="font-medium text-red-800">No pudimos cargar la información</p>
      <p className="max-w-md text-sm text-red-700">{handleApiError(error)}</p>
      {onReintentar && (
        <Button variante="secondary" tamano="sm" onClick={onReintentar}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
