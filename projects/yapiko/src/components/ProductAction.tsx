import { Plus } from 'lucide-react'
import type { Dispatch } from 'react'
import type { Cart } from '../domain/order'
import type { Strings } from '../i18n/strings'
import type { cartReducer } from '../state/cart'
import { Quantity } from './Quantity'

export type CartDispatch = Dispatch<Parameters<typeof cartReducer>[1]>

type Props = {
  id: string
  name: string
  cart: Cart
  dispatch: CartDispatch
  copy: Strings
  showText?: boolean
}

export function ProductAction({ id, name, cart, dispatch, copy, showText }: Props) {
  return cart[id] ? (
    <Quantity label={name} value={cart[id]} copy={copy}
      onDecrease={() => dispatch({ type: 'decrement', id })}
      onIncrease={() => dispatch({ type: 'increment', id })} />
  ) : (
    <button className={showText ? 'add-button add-button-wide' : 'add-button'} type="button"
      aria-label={`${copy.add} · ${name}`} onClick={() => dispatch({ type: 'increment', id })}>
      {showText && copy.add}<Plus size={21} aria-hidden="true" />
    </button>
  )
}
