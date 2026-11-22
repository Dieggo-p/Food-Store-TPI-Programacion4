import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { useId } from 'react'
import { cn } from '@/shared/utils/cn'

const BASE =
  'block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm text-stone-900 ring-1 ring-inset ring-stone-300 ' +
  'placeholder:text-stone-400 focus:ring-2 focus:ring-inset focus:ring-brand-500 disabled:bg-stone-100'
const CON_ERROR = 'ring-red-400 focus:ring-red-500'

interface CampoProps {
  label?: string
  error?: string
  ayuda?: string
}

function Campo({ id, label, error, ayuda, children }: CampoProps & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-stone-700">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : (
        ayuda && <p className="text-xs text-stone-500">{ayuda}</p>
      )}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & CampoProps

export function Input({ label, error, ayuda, className, id, ...props }: InputProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <Campo id={inputId} label={label} error={error} ayuda={ayuda}>
      <input id={inputId} aria-invalid={Boolean(error)} className={cn(BASE, error && CON_ERROR, className)} {...props} />
    </Campo>
  )
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & CampoProps

export function Textarea({ label, error, ayuda, className, id, ...props }: TextareaProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <Campo id={inputId} label={label} error={error} ayuda={ayuda}>
      <textarea id={inputId} aria-invalid={Boolean(error)} className={cn(BASE, error && CON_ERROR, className)} {...props} />
    </Campo>
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & CampoProps

export function Select({ label, error, ayuda, className, id, children, ...props }: SelectProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <Campo id={inputId} label={label} error={error} ayuda={ayuda}>
      <select id={inputId} aria-invalid={Boolean(error)} className={cn(BASE, error && CON_ERROR, className)} {...props}>
        {children}
      </select>
    </Campo>
  )
}
