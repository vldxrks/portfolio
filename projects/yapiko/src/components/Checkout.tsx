import { useState, type FormEvent } from 'react'
import { pickupPoints, zones, type Zone } from '../data/deliveryAndLocations'
import type { Locale } from '../i18n/locales'
import { checkoutLimits, validateCheckout, type Fulfilment } from '../domain/order'
import type { Strings } from '../i18n/strings'

type Props = {
  copy: Strings
  locale: Locale
  zone: Zone
  fulfilment: Fulfilment
  onZone: (zone: Zone) => void
  onConfirm: () => void
}

export function Checkout({ copy, locale, zone, fulfilment, onZone, onConfirm }: Props) {
  const [errors, setErrors] = useState<ReturnType<typeof validateCheckout>>({})

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const next = validateCheckout(new FormData(form), fulfilment)
    setErrors(next)
    const firstField = Object.keys(next)[0]
    if (firstField) {
      const input = form.elements.namedItem(firstField)
      if (input instanceof HTMLElement) input.focus()
      return
    }
    onConfirm()
  }

  return (
    <form id="checkout-form" className="checkout-form" method="post" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="checkout-name">{copy.name}</label>
        <input id="checkout-name" name="name" autoComplete="name" maxLength={checkoutLimits.name} required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />
        {errors.name && <span className="field-error" id="name-error" role="alert">{copy.errorName}</span>}
      </div>
      <div className="field">
        <label htmlFor="checkout-phone">{copy.phone}</label>
        <input id="checkout-phone" name="phone" type="tel" autoComplete="tel" placeholder="+380" maxLength={checkoutLimits.phone} required aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'phone-error' : undefined} />
        {errors.phone && <span className="field-error" id="phone-error" role="alert">{copy.errorPhone}</span>}
      </div>
      {fulfilment === 'delivery' ? <>
        <div className="field">
          <label htmlFor="checkout-zone">{copy.location}</label>
          <select id="checkout-zone" name="zone" value={zone.id} onChange={event => {
            const next = zones.find(option => option.id === event.target.value)
            if (next) onZone(next)
          }} aria-invalid={Boolean(errors.zone)} aria-describedby={errors.zone ? 'zone-error' : undefined}>
            {zones.map(option => <option value={option.id} key={option.id}>{option.name[locale]}</option>)}
          </select>
          {errors.zone && <span className="field-error" id="zone-error" role="alert">{copy.errorZone}</span>}
        </div>
        <div className="field">
          <label htmlFor="checkout-address">{copy.address}</label>
          <input id="checkout-address" name="address" autoComplete="street-address" maxLength={checkoutLimits.address} required aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? 'address-error' : undefined} />
          {errors.address && <span className="field-error" id="address-error" role="alert">{copy.errorAddress}</span>}
        </div>
      </> : (
        <div className="field">
          <label htmlFor="checkout-point">{copy.point}</label>
          <select id="checkout-point" name="point" defaultValue="" required aria-invalid={Boolean(errors.point)} aria-describedby={errors.point ? 'point-error' : undefined}>
            <option value="" disabled>{copy.choosePoint}</option>
            {pickupPoints.map(point => <option key={point.id} value={point.id}>{point.address[locale]}</option>)}
          </select>
          {errors.point && <span className="field-error" id="point-error" role="alert">{copy.errorPoint}</span>}
        </div>
      )}
      <div className="field">
        <label htmlFor="checkout-comment">{copy.comment}</label>
        <textarea id="checkout-comment" name="comment" rows={2} maxLength={checkoutLimits.comment} aria-invalid={Boolean(errors.comment)} aria-describedby={errors.comment ? 'comment-error' : undefined} />
        {errors.comment && <span className="field-error" id="comment-error" role="alert">{copy.errorComment}</span>}
      </div>
      <p className="demo-note">{copy.demoNote}</p>
    </form>
  )
}
