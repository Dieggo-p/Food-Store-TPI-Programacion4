import { useState } from 'react'
import { cn } from '@/shared/utils/cn'

interface ImagenProductoProps {
  src: string | null
  alt: string
  className?: string
}

/** Imagen por URL con un respaldo visual si falta o no carga. */
export function ImagenProducto({ src, alt, className }: ImagenProductoProps) {
  const [fallo, setFallo] = useState(false)
  if (!src || fallo) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-gradient-to-br from-brand-100 to-amber-50 font-display text-3xl font-bold text-brand-600',
          className,
        )}
        aria-label={alt}
        role="img"
      >
        {alt.charAt(0).toUpperCase()}
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFallo(true)} className={cn('object-cover', className)} />
}
