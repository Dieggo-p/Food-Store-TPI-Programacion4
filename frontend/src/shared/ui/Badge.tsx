import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

type Tono = 'verde' | 'rojo' | 'gris' | 'naranja' | 'violeta'

const TONOS: Record<Tono, string> = {
  verde: 'bg-emerald-100 text-emerald-800',
  rojo: 'bg-red-100 text-red-700',
  gris: 'bg-stone-100 text-stone-600',
  naranja: 'bg-brand-100 text-brand-700',
  violeta: 'bg-violet-100 text-violet-700',
}

export function Badge({ tono = 'gris', children }: { tono?: Tono; children: ReactNode }) {
  return <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium', TONOS[tono])}>{children}</span>
}
