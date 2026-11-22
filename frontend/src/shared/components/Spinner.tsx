export function Spinner({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-stone-500" role="status">
      <span className="size-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" aria-hidden />
      <span className="text-sm">{texto}</span>
    </div>
  )
}
