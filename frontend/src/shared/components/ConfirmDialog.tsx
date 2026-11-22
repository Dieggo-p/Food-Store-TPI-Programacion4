import type { ReactNode } from 'react'
import { Button } from '@/shared/ui/Button'
import { Modal } from '@/shared/ui/Modal'

interface ConfirmDialogProps {
  abierto: boolean
  titulo: string
  mensaje: ReactNode
  textoConfirmar?: string
  peligroso?: boolean
  cargando?: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

export function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  peligroso = false,
  cargando = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={onCancelar} ancho="sm">
      <div className="space-y-5">
        <div className="text-sm text-stone-600">{mensaje}</div>
        <div className="flex justify-end gap-2">
          <Button variante="secondary" onClick={onCancelar} disabled={cargando}>
            Volver
          </Button>
          <Button variante={peligroso ? 'danger' : 'primary'} onClick={onConfirmar} cargando={cargando}>
            {textoConfirmar}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
