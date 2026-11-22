import { useForm } from '@tanstack/react-form'
import { ETIQUETA_FORMA_PAGO, FORMAS_PAGO, type FormaPago } from '@/features/pedidos/types'
import { Button } from '@/shared/ui/Button'
import { Input, Textarea } from '@/shared/ui/Input'
import { cn } from '@/shared/utils/cn'
import { errorDeCampo } from '@/shared/utils/formErrors'

export interface DatosCheckout {
  direccion_entrega: string
  forma_pago: FormaPago
  notas: string
}

interface CheckoutFormProps {
  onConfirmar: (datos: DatosCheckout) => Promise<void>
  deshabilitado?: boolean
}

/** Formulario de checkout con TanStack Form (RN-06: forma de pago y dirección 5..200). */
export function CheckoutForm({ onConfirmar, deshabilitado = false }: CheckoutFormProps) {
  const form = useForm({
    defaultValues: { direccion_entrega: '', forma_pago: 'EFECTIVO' as FormaPago, notas: '' },
    onSubmit: async ({ value }) => {
      await onConfirmar(value)
    },
  })

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <form.Field
        name="direccion_entrega"
        validators={{
          onChange: ({ value }) => {
            const largo = value.trim().length
            if (largo < 5) return 'La dirección debe tener al menos 5 caracteres'
            if (largo > 200) return 'Máximo 200 caracteres'
            return undefined
          },
        }}
      >
        {(field) => (
          <Input
            label="Dirección de entrega"
            placeholder="Calle, número, piso, ciudad"
            autoComplete="street-address"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            onBlur={field.handleBlur}
            error={errorDeCampo(field.state.meta)}
          />
        )}
      </form.Field>

      <form.Field name="forma_pago">
        {(field) => (
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-stone-700">Forma de pago</legend>
            <div className="grid grid-cols-2 gap-3">
              {FORMAS_PAGO.map((fp) => (
                <label
                  key={fp}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl p-4 ring-1 transition',
                    field.state.value === fp ? 'bg-brand-50 ring-2 ring-brand-500' : 'ring-stone-300 hover:bg-stone-50',
                  )}
                >
                  <input
                    type="radio"
                    name={field.name}
                    value={fp}
                    checked={field.state.value === fp}
                    onChange={() => field.handleChange(fp)}
                    className="accent-brand-600"
                  />
                  <span className="text-sm font-medium">
                    {fp === 'EFECTIVO' ? '💵 ' : '🏦 '}
                    {ETIQUETA_FORMA_PAGO[fp]}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-stone-500">El pago se realiza al recibir el pedido o por transferencia (sin pasarela).</p>
          </fieldset>
        )}
      </form.Field>

      <form.Field
        name="notas"
        validators={{ onChange: ({ value }) => (value.length > 500 ? 'Máximo 500 caracteres' : undefined) }}
      >
        {(field) => (
          <Textarea
            label="Notas (opcional)"
            rows={3}
            placeholder="Ej: sin cebolla, tocar timbre 2B"
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
            onBlur={field.handleBlur}
            error={errorDeCampo(field.state.meta)}
          />
        )}
      </form.Field>

      <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
        {([canSubmit, isSubmitting]) => (
          <Button
            type="submit"
            tamano="lg"
            className="w-full"
            disabled={!canSubmit || deshabilitado}
            cargando={isSubmitting}
          >
            Confirmar pedido
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
