import { deliveryPolicy, pickupPoints, zones, type Zone } from '../data/deliveryAndLocations'
import { products } from '../data/menu'
export { money } from './money'

export type Cart = Record<string, number>
export type Fulfilment = 'delivery' | 'pickup'
export const MAX_QUANTITY = 99

export function quote(cart: Cart, zone: Zone, fulfilment: Fulfilment) {
  const lines = products.flatMap(product => {
    const quantity = cart[product.id] ?? 0
    return quantity ? [{ product, quantity, lineTotal: quantity * product.price }] : []
  })
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const delivery = fulfilment === 'delivery'
  const fee = !delivery || subtotal === 0 ? 0
    : zone.freeFrom !== null && subtotal >= zone.freeFrom ? 0 : zone.fee
  const missingMinimum = delivery && zone.minimum !== null ? Math.max(zone.minimum - subtotal, 0) : 0
  const pickupDiscountNeedsCheck = !delivery && lines.some(({ product }) => product.referencePrice !== undefined)
  const discountableSubtotal = lines.reduce(
    (sum, { product, lineTotal }) => sum + (product.referencePrice === undefined ? lineTotal : 0), 0,
  )
  const discount = delivery ? 0 : Math.round(discountableSubtotal * deliveryPolicy.pickupDiscountPercent / 100)
  return { lines, subtotal, count, fee, discount, pickupDiscountNeedsCheck, missingMinimum, total: fee === null ? null : subtotal - discount + fee }
}

const namePattern = /^\p{L}[\p{L}\p{M}\p{Zs}.'’ʼ‐‑-]*$/u
const singleLineControls = /[\p{Cc}\p{Cf}]/u
const commentControls = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/u

export const checkoutLimits = {
  name: 80,
  phone: 24,
  address: 180,
  comment: 300,
} as const

type CheckoutField = keyof typeof checkoutLimits | 'zone' | 'point'

// FormData can contain repeated fields or files even when the form only renders text controls.
function readCheckoutField(data: FormData, field: CheckoutField, limit: number, optional = false) {
  const values = data.getAll(field)
  if (optional && values.length === 0) return ''
  const value = values[0]
  if (values.length !== 1 || typeof value !== 'string' || value.length > limit) return null
  return value.normalize('NFC')
}

export function validateCheckout(data: FormData, fulfilment: Fulfilment) {
  const errors: Partial<Record<CheckoutField, true>> = {}
  const rawName = readCheckoutField(data, 'name', checkoutLimits.name)
  const name = rawName?.trim()
  if (!rawName || !name || name.length < 2 || singleLineControls.test(rawName) || !namePattern.test(name)) errors.name = true

  const phone = readCheckoutField(data, 'phone', checkoutLimits.phone)
  const phoneDigits = phone?.trim().replace(/[\p{Zs}()-]/gu, '')
  if (!phone || !/^[+0-9\p{Zs}()-]+$/u.test(phone) || !phoneDigits || !/^(?:\+?380|0)\d{9}$/.test(phoneDigits)) {
    errors.phone = true
  }

  if (fulfilment === 'delivery') {
    const zone = readCheckoutField(data, 'zone', 64)
    const address = readCheckoutField(data, 'address', checkoutLimits.address)
    if (!zones.some(option => option.id === zone)) errors.zone = true
    if (!address || address.trim().length < 5 || !/\p{L}/u.test(address) || !/\p{N}/u.test(address) || singleLineControls.test(address)) {
      errors.address = true
    }
  } else {
    const point = readCheckoutField(data, 'point', 64)
    if (!pickupPoints.some(option => option.id === point)) errors.point = true
  }

  const comment = readCheckoutField(data, 'comment', checkoutLimits.comment, true)
  if (comment === null || commentControls.test(comment)) errors.comment = true
  return errors
}
