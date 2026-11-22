import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div className={cn('rounded-2xl bg-white shadow-sm ring-1 ring-stone-200', className)} {...props}>
      {children}
    </div>
  )
}
