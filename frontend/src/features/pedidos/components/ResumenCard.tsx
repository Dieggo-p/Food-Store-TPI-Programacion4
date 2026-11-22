import { cn } from '@/shared/utils/cn'

interface ResumenCardProps {
  titulo: string
  valor: string | number
  icono: string
  tono: 'amber' | 'sky' | 'emerald' | 'stone' | 'brand' | 'violet'
  detalle?: string
}

const TONOS: Record<ResumenCardProps['tono'], string> = {
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  stone: 'bg-stone-100 text-stone-600 ring-stone-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
}

export function ResumenCard({ titulo, valor, icono, tono, detalle }: ResumenCardProps) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-stone-500">{titulo}</p>
        <span className={cn('flex size-9 items-center justify-center rounded-xl ring-1', TONOS[tono])} aria-hidden>
          {icono}
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-stone-900">{valor}</p>
      {detalle && <p className="mt-1 text-xs text-stone-400">{detalle}</p>}
    </div>
  )
}
