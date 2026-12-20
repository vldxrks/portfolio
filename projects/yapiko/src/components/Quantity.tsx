import { Minus, Plus } from 'lucide-react'
import { MAX_QUANTITY } from '../domain/order'
import type { Strings } from '../i18n/strings'

type Props = {
  label: string
  value: number
  copy: Strings
  minimum?: number
  maximum?: number
  onDecrease: () => void
  onIncrease: () => void
}

export function Quantity({ label, value, copy, minimum, maximum = MAX_QUANTITY, onDecrease, onIncrease }: Props) {
  return (
    <div className="quantity" role="group" aria-label={label}>
      <button type="button" aria-label={`${copy.minus} · ${label}`} onClick={onDecrease} disabled={minimum !== undefined && value <= minimum}><Minus size={16} aria-hidden="true" /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label={`${copy.plus} · ${label}`} onClick={onIncrease} disabled={value >= maximum}>
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
