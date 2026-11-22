import { useForm } from '@tanstack/react-form'
import type { ProductoRead, ProductoStockUpdate } from '@/features/productos/types'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { errorDeCampo } from '@/shared/utils/formErrors'

interface StockFormProps {
  producto: ProductoRead
  onGuardar: (datos: ProductoStockUpdate) => Promise<void>
  onCancelar: () => void
}

/** Cambio rápido de stock y disponibilidad (PATCH /productos/{id}/stock). */
export function StockForm({ producto, onGuardar, onCancelar }: StockFormProps) {
  const form = useForm({
    defaultValues: { stock: producto.stock, disponible: producto.disponible },
    onSubmit: async ({ value }) => onGuardar(value),
  })

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        void form.handleSubmit()
      }}
    >
      <p className="text-sm text-stone-600">
        Producto: <strong>{producto.nombre}</strong>
      </p>
      <form.Field
        name="stock"
        validators={{
          onChange: ({ value }) => (Number.isInteger(value) && value >= 0 ? undefined : 'Entero mayor o igual a 0'),
        }}
      >
        {(field) => (
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Input
                label="Stock"
                type="number"
                min={0}
                step={1}
                autoFocus
                value={Number.isNaN(field.state.value) ? '' : field.state.value}
                onChange={(e) => field.handleChange(e.target.valueAsNumber)}
                onBlur={field.handleBlur}
                error={errorDeCampo(field.state.meta)}
              />
            </div>
            {[5, 10].map((n) => (
              <Button
                key={n}
                variante="secondary"
                onClick={() => field.handleChange((Number.isNaN(field.state.value) ? 0 : field.state.value) + n)}
              >
                +{n}
              </Button>
            ))}
          </div>
        )}
      </form.Field>
      <form.Field name="disponible">
        {(field) => (
          <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
            <input
              type="checkbox"
              checked={field.state.value}
              onChange={(e) => field.handleChange(e.target.checked)}
              className="size-4 accent-brand-600"
            />
            Disponible para la venta
          </label>
        )}
      </form.Field>
      <div className="flex justify-end gap-2 pt-2">
        <Button variante="secondary" onClick={onCancelar}>
          Cancelar
        </Button>
        <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
          {([canSubmit, isSubmitting]) => (
            <Button type="submit" disabled={!canSubmit} cargando={isSubmitting}>
              Guardar stock
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}
