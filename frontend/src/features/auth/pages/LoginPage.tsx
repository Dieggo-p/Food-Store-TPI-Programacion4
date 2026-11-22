import { useForm } from '@tanstack/react-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useLogin } from '@/features/auth/hooks/useAuth'
import { handleApiError } from '@/shared/api/handleApiError'
import { Alerta } from '@/shared/components/Alerta'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { Input } from '@/shared/ui/Input'
import { errorDeCampo } from '@/shared/utils/formErrors'
import { useAuthStore } from '@/store/authStore'

interface EstadoNavegacion {
  from?: string
  registrado?: string
}

export function LoginPage() {
  const usuario = useAuthStore((s) => s.usuario)
  const navigate = useNavigate()
  const location = useLocation()
  const estado = (location.state ?? {}) as EstadoNavegacion
  const login = useLogin()

  const form = useForm({
    defaultValues: { username: estado.registrado ?? '', password: '' },
    onSubmit: async ({ value }) => {
      // Si falla, el mensaje se muestra con login.error (no se propaga el rechazo).
      const perfil = await login
        .mutateAsync({ username: value.username.trim(), password: value.password })
        .catch(() => null)
      if (!perfil) return
      const destino = estado.from ?? (perfil.role === 'admin' ? '/admin/resumen' : '/')
      navigate(destino, { replace: true })
    },
  })

  if (usuario && login.isIdle) return <Navigate to="/" replace />

  return (
    <div className="mx-auto max-w-md">
      <Card className="p-8">
        <h1 className="text-3xl font-bold">Ingresar</h1>
        <p className="mt-1 text-sm text-stone-500">Accedé para confirmar pedidos y ver tu historial.</p>

        {estado.registrado && (
          <div className="mt-4">
            <Alerta tipo="exito">¡Cuenta creada! Ingresá con tu contraseña.</Alerta>
          </div>
        )}
        {estado.from && !estado.registrado && (
          <div className="mt-4">
            <Alerta tipo="info">Iniciá sesión para continuar.</Alerta>
          </div>
        )}

        <form
          className="mt-6 space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            e.stopPropagation()
            void form.handleSubmit()
          }}
        >
          <form.Field
            name="username"
            validators={{ onChange: ({ value }) => (value.trim() ? undefined : 'Ingresá tu usuario') }}
          >
            {(field) => (
              <Input
                label="Usuario"
                autoComplete="username"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={errorDeCampo(field.state.meta)}
              />
            )}
          </form.Field>

          <form.Field
            name="password"
            validators={{ onChange: ({ value }) => (value ? undefined : 'Ingresá tu contraseña') }}
          >
            {(field) => (
              <Input
                label="Contraseña"
                type="password"
                autoComplete="current-password"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                error={errorDeCampo(field.state.meta)}
              />
            )}
          </form.Field>

          {login.isError && <Alerta tipo="error">{handleApiError(login.error)}</Alerta>}

          <form.Subscribe selector={(s) => [s.canSubmit, s.isSubmitting] as const}>
            {([canSubmit, isSubmitting]) => (
              <Button type="submit" className="w-full" tamano="lg" disabled={!canSubmit} cargando={isSubmitting}>
                Ingresar
              </Button>
            )}
          </form.Subscribe>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">
          ¿No tenés cuenta?{' '}
          <Link to="/register" className="font-medium text-brand-700 hover:underline">
            Registrate
          </Link>
        </p>
      </Card>
    </div>
  )
}
