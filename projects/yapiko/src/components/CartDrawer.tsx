import { useEffect, useRef, useState, type Dispatch } from 'react'
import { ArrowLeft, ShoppingBag, Trash2, X } from 'lucide-react'
import { clarification, deliveryPolicy, type Zone } from '../data/deliveryAndLocations'
import type { Locale } from '../i18n/locales'
import { money, quote, type Cart, type Fulfilment } from '../domain/order'
import type { Strings } from '../i18n/strings'
import { cartReducer } from '../state/cart'
import { Checkout } from './Checkout'
import { BrandLogo } from './BrandLogo'
import { ProductPhoto } from './ProductPhoto'
import { Quantity } from './Quantity'

type Props = {
  cart: Cart
  copy: Strings
  locale: Locale
  zone: Zone
  onZone: (zone: Zone) => void
  onClose: () => void
  dispatch: Dispatch<Parameters<typeof cartReducer>[1]>
}

export function CartDrawer({ cart, copy, locale, zone, onZone, onClose, dispatch }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [closing, setClosing] = useState(false)
  const [stage, setStage] = useState<'cart' | 'checkout' | 'success'>('cart')
  const [fulfilment, setFulfilment] = useState<Fulfilment>('delivery')
  const summary = quote(cart, zone, fulfilment)
  const canOrder = summary.count > 0 && summary.missingMinimum === 0 && summary.total !== null
  const title = { cart: copy.cart, checkout: copy.orderTitle, success: copy.success }[stage]

  useEffect(() => {
    const panel = dialog.current
    panel?.showModal()
    return () => { panel?.close() }
  }, [])

  useEffect(() => {
    heading.current?.focus()
  }, [stage])

  function closeDrawer() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose()
      return
    }
    setClosing(true)
  }

  return (
    <dialog className={closing ? 'drawer is-closing' : 'drawer'} ref={dialog} aria-labelledby="drawer-title"
      onCancel={event => { event.preventDefault(); closeDrawer() }}
      onClick={event => { if (event.target === event.currentTarget) closeDrawer() }}
      onAnimationEnd={event => {
        if (closing && event.target === event.currentTarget && event.animationName === 'drawer-out') onClose()
      }}>
      <div className="drawer-panel">
        <header className="drawer-heading">
          <div className="drawer-brand">
            <BrandLogo size={72} />
            <h2 id="drawer-title" ref={heading} tabIndex={-1}>{title}</h2>
          </div>
          <button type="button" className="icon-button" aria-label={copy.close} onClick={closeDrawer}><X size={22} /></button>
        </header>
        {stage === 'success' ? (
          <div className="drawer-success">
            <BrandLogo variant="accent" size={160} decorative />
            <p>{copy.successNote}</p>
            <button className="button primary" type="button" onClick={closeDrawer}>{copy.toMenu}</button>
          </div>
        ) : <>
          <div className="drawer-body">
            {stage === 'checkout' && (
              <button type="button" className="back-button" onClick={() => setStage('cart')}><ArrowLeft size={17} />{copy.back}</button>
            )}
            {summary.count > 0 && (
              <div className="method" role="group" aria-label={copy.method}>
                <button type="button" aria-pressed={fulfilment === 'delivery'} onClick={() => setFulfilment('delivery')}>{copy.delivery}</button>
                <button type="button" aria-pressed={fulfilment === 'pickup'} onClick={() => setFulfilment('pickup')}>{copy.pickup}</button>
              </div>
            )}
            {stage === 'cart' ? (
              summary.count ? (
                <ul className="cart-items">
                  {summary.lines.map(({ product, quantity, lineTotal }) => (
                    <li key={product.id}>
                      <div className="cart-photo"><ProductPhoto src={product.image} fallbackLabel={copy.noPhoto} /></div>
                      <div className="cart-item-details">
                        <strong>{product.name[locale]}</strong>
                        <span>{product.priceFrom && `${copy.basePrice} `}{money(lineTotal, locale)}</span>
                        <Quantity label={product.name[locale]} value={quantity} copy={copy}
                          onDecrease={() => dispatch({ type: 'decrement', id: product.id })}
                          onIncrease={() => dispatch({ type: 'increment', id: product.id })} />
                      </div>
                      <button type="button" className="icon-button" aria-label={`${copy.remove} · ${product.name[locale]}`}
                        onClick={() => dispatch({ type: 'remove', id: product.id })}><Trash2 size={18} /></button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-cart"><ShoppingBag size={32} aria-hidden="true" /><p>{copy.emptyCart}</p></div>
              )
            ) : (
              <Checkout copy={copy} locale={locale} zone={zone} fulfilment={fulfilment} onZone={onZone}
                onConfirm={() => {
                  if (!canOrder) return
                  dispatch({ type: 'clear' })
                  setStage('success')
                }} />
            )}
          </div>
          {summary.count > 0 && (
            <footer className="drawer-footer">
              <dl aria-live="polite">
                <div><dt>{copy.subtotal}</dt><dd>{money(summary.subtotal, locale)}</dd></div>
                {fulfilment === 'delivery' && <div><dt>{copy.delivery} · {zone.name[locale]}</dt><dd>{summary.fee === null ? clarification[locale] : summary.fee ? money(summary.fee, locale) : copy.free}</dd></div>}
                {summary.discount > 0 && <div><dt>{copy.pickup} −{deliveryPolicy.pickupDiscountPercent}%</dt><dd>−{money(summary.discount, locale)}</dd></div>}
                <div className="summary-total"><dt>{copy.total}</dt><dd>{summary.total === null ? clarification[locale] : money(summary.total, locale)}</dd></div>
              </dl>
              {fulfilment === 'delivery' && zone.minimum === null && <p className="quote-note">{copy.minUnknown}</p>}
              {summary.pickupDiscountNeedsCheck && <p className="quote-note">{copy.pickupDealNote}</p>}
              {summary.lines.some(({ product }) => product.priceFrom) && <p className="quote-note">{copy.basePriceNote}</p>}
              {summary.total === null && <p className="minimum-note">{deliveryPolicy.addressNote[locale]}</p>}
              {summary.missingMinimum > 0 && <p className="minimum-note">{copy.minGap} {money(summary.missingMinimum, locale)}.</p>}
              {stage === 'cart' ? (
                <button key="checkout" className="button primary full" type="button" disabled={!canOrder} onClick={() => setStage('checkout')}>{copy.checkout}</button>
              ) : (
                <button key="confirm" className="button primary full" type="submit" form="checkout-form" disabled={!canOrder}>{copy.confirm}</button>
              )}
            </footer>
          )}
        </>}
      </div>
    </dialog>
  )
}
