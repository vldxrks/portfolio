import { products } from '../data/menu'
import { MAX_QUANTITY, type Cart } from '../domain/order'

const storageKey = 'yapiko-kyiv-cart'
const previousStorageKey = 'nori-house-cart'

export function loadCart(): Cart {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? localStorage.getItem(previousStorageKey) ?? 'null')
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return {}
    const saved = data as Record<string, unknown>
    return Object.fromEntries(products.flatMap(({ id }) => {
      const quantity = saved[id]
      return typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0
        ? [[id, Math.min(quantity, MAX_QUANTITY)]]
        : []
    }))
  } catch {
    return {}
  }
}

export function saveCart(cart: Cart) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart))
  } catch {
    // The in-memory cart remains usable when browser storage is unavailable.
  }
}

type CartAction = { type: 'increment' | 'decrement' | 'remove'; id: string } | { type: 'add'; id: string; quantity: number } | { type: 'clear' }

export function cartReducer(cart: Cart, action: CartAction): Cart {
  if (action.type === 'clear') return {}
  const next = { ...cart }
  const current = next[action.id] ?? 0
  if (action.type === 'add') {
    if (!Number.isInteger(action.quantity) || action.quantity < 1) return cart
    next[action.id] = Math.min(current + action.quantity, MAX_QUANTITY)
    return next
  }
  if (action.type === 'remove' || (action.type === 'decrement' && current <= 1)) {
    delete next[action.id]
  } else {
    next[action.id] = action.type === 'increment' ? Math.min(current + 1, MAX_QUANTITY) : current - 1
  }
  return next
}
