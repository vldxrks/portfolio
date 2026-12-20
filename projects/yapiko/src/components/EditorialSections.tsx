import { Link, useHref, useLocation } from 'react-router'
import { ArrowRight, ArrowUpRight, Clock3, MapPin } from 'lucide-react'
import { craftStories, editorial, flagship } from '../data/editorial'
import { callCenter, city, clarification, deliveryPolicy, deliverySources, locations, namedDistricts, zones, type Zone } from '../data/deliveryAndLocations'
import { catalogueCheckedOn, productPath, products } from '../data/menu'
import type { Locale } from '../i18n/locales'
import { money, type Cart } from '../domain/order'
import type { Strings } from '../i18n/strings'
import { publicAsset } from '../public-assets'
import { BrandLogo } from './BrandLogo'
import { ProductPhoto } from './ProductPhoto'
import { ProductAction, type CartDispatch } from './ProductAction'

type CopyProps = { locale: Locale; copy: Strings }

export function Manifesto({ locale }: { locale: Locale }) {
  return (
    <section className="manifesto-root shell section-pad" id="manifesto" aria-labelledby="manifesto-title">
      <p className="eyebrow" data-reveal>{editorial.manifestoLabel[locale]}</p>
      <h2 className="display" id="manifesto-title">
        {editorial.manifesto.map((line, index) => <span data-reveal data-delay={index + 1} key={line.uk}>{line[locale]}</span>)}
      </h2>
      <p className="manifesto-description" data-reveal data-delay="3">{editorial.manifestoBody[locale]}</p>
    </section>
  )
}

export function Flagship({ locale, copy, cart, dispatch }: CopyProps & { cart: Cart; dispatch: CartDispatch }) {
  return (
    <section className="flagship-sets-root section-pad" id="sets" aria-labelledby="sets-title">
      <div className="shell">
        <h2 className="display" id="sets-title" data-reveal>{editorial.flagship[locale]}</h2>
        <div className="flagship-grid">
          {flagship.map((id, index) => {
            const product = products.find(item => item.id === id)
            if (!product) return null
            return (
              <article key={id} data-reveal data-delay={index + 1}>
                <ProductPhoto src={product.image} fallbackLabel={copy.noPhoto} />
                <div className="flagship-content">
                  <p className="eyebrow">{product.pieces} {copy.piecesUnit} · {product.weightGrams} {copy.weightUnit}</p>
                  <h3><Link to={productPath(product)}>{product.name[locale]}</Link></h3>
                  <p>{product.ingredients[locale]}</p>
                  <div className="flagship-action">
                    <strong>{money(product.price, locale)}</strong>
                    <ProductAction id={id} name={product.name[locale]} cart={cart} dispatch={dispatch} copy={copy} showText />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function Craft({ locale }: { locale: Locale }) {
  return (
    <section className="craft-root shell section-pad" aria-labelledby="craft-title">
      <h2 className="display" id="craft-title" data-reveal>{editorial.craft[locale]}</h2>
      <div className="craft-grid" data-reveal>
        {craftStories.map(({ image, title, body }, index) => (
          <article key={image} data-reveal data-delay={index}>
            <img src={publicAsset(`images/${image}.webp`)} alt="" width={744} height={328} loading="lazy" />
            <div><h3>{title[locale]}</h3><p>{body[locale]}</p></div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Drops({ locale, copy }: CopyProps) {
  const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  const weekly = products.find(product => product.id === 'weekly-47' && product.referencePrice !== undefined)
  return (
    <section className="drops-root shell section-pad" id="drops" aria-labelledby="drops-title">
      <h2 className="display" id="drops-title" data-reveal>{editorial.drops[locale]}</h2>
      <ul>
        {weekly && <li data-reveal>
          <Link to={productPath(weekly)}>
            <span className="drop-date">{copy.checked} <time dateTime={catalogueCheckedOn}>{format.format(new Date(catalogueCheckedOn))}</time></span>
            <div><span className="eyebrow">{copy.promo} · Yapiko</span><h3>{weekly.name[locale]} · {money(weekly.price, locale)}</h3></div>
            <ArrowRight aria-hidden="true" />
          </Link>
        </li>}
        <li data-reveal>
          <Link to="/#delivery">
            <span className="drop-date">Yapiko</span>
            <div><span className="eyebrow">{copy.pickup}</span><h3>−{deliveryPolicy.pickupDiscountPercent}% {copy.pickupOffer}</h3></div>
            <ArrowRight aria-hidden="true" />
          </Link>
        </li>
      </ul>
    </section>
  )
}

export function Delivery({ locale, copy, zone, onZone }: CopyProps & { zone: Zone; onZone: (zone: Zone) => void }) {
  const point = locations.find(location => location.id === zone.locationId)
  const pending = clarification[locale]
  const amount = (value: number | null) => value === null ? pending : money(value, locale)
  return (
    <section className="delivery-root section-pad" id="delivery" aria-labelledby="delivery-title">
      <div className="shell delivery-layout">
        <div>
          <p className="eyebrow"><MapPin size={16} aria-hidden="true" />{city.name[locale]} · Yapiko</p>
          <h2 className="display" id="delivery-title" data-reveal>{copy.deliveryTitle}</h2>
          <p className="delivery-hours"><Clock3 size={18} aria-hidden="true" />{copy.daily} {deliveryPolicy.hours}</p>
          <p className="delivery-context">{copy.deliveryOverview} {copy.from} {deliveryPolicy.fromMinutes} {copy.minutes}. {deliveryPolicy.beforeClosing[locale]}</p>
          <p className="delivery-context">{deliveryPolicy.addressNote[locale]}</p>
          <div className="delivery-source-links">
            <a href={deliverySources.delivery}>{copy.map} <ArrowUpRight size={15} aria-hidden="true" /></a>
            <a href={deliverySources.addresses}>{copy.addresses} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="delivery-panel" data-reveal>
          <div className="zone-tabs" role="group" aria-label={copy.location}>
            {zones.map(option => (
              <button key={option.id} type="button" aria-pressed={zone.id === option.id} onClick={() => onZone(option)}>
                {option.name[locale]}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <div className="zone-content" key={zone.id}>
              <h3>{zone.name[locale]}</h3>
              {point && <p>{point.address[locale]}</p>}
              <dl>
                <div><dt>{editorial.deliveryTime[locale]}</dt><dd>{zone.eta === null ? pending : `≈ ${zone.eta} ${copy.minutes}`}</dd></div>
                <div><dt>{editorial.deliveryCost[locale]}</dt><dd>{amount(zone.fee)}</dd></div>
                <div><dt>{copy.freeFrom}</dt><dd>{amount(zone.freeFrom)}</dd></div>
                <div><dt>{copy.minimum}</dt><dd>{amount(zone.minimum)}</dd></div>
                <div><dt>{copy.accepting}</dt><dd>{zone.hours ?? pending}</dd></div>
              </dl>
            </div>
          </div>
        </div>
        <div className="delivery-details">
          <div>
            <h3>{copy.paymentPickup}</h3>
            <p>{copy.pickupDiscount}: {deliveryPolicy.pickupDiscountPercent}%.</p>
            <ul>{deliveryPolicy.payments.map(payment => <li key={payment.uk}>{payment[locale]}</li>)}</ul>
            <h3>{copy.districts}</h3>
            <p>{namedDistricts.map(district => district[locale]).join(' · ')}</p>
            <p>{copy.coverage}</p>
          </div>
          <div>
            <h3>{copy.locations}</h3>
            <ul className="location-list">
              {locations.map(location => (
                <li key={location.id}>
                  <a href={location.source}>{location.address[locale]} <ArrowUpRight size={14} aria-hidden="true" /></a>
                  <span>{location.area?.[locale] ?? `${copy.district}: ${pending}`} · {location.hours ?? `${copy.schedule}: ${pending}`}</span>
                  <span>{location.restaurant ? copy.restaurant : copy.locationType} · {copy.pickup}: {location.pickup ? copy.confirmed : pending} · <a href={`tel:${location.phone ?? callCenter}`}>{location.phone ?? callCenter}</a></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="delivery-faq" id="faq">
          <h3>{copy.faq}</h3>
          <details><summary>{copy.faqDelivery}</summary><p>{copy.faqDeliveryAnswer}</p></details>
          <details><summary>{copy.faqPickup}</summary><p>{copy.faqPickupAnswer}</p></details>
          <details><summary>{copy.faqOrder}</summary><p>{copy.faqOrderAnswer}</p></details>
        </div>
      </div>
    </section>
  )
}

export function Footer({ locale, copy }: CopyProps) {
  const { pathname } = useLocation()
  const href = useHref(pathname)
  const shareUrl = encodeURIComponent(new URL(href, window.location.origin).href)
  return (
    <footer className="footer-root" id="contacts">
      <div className="shell">
        <div className="footer-columns">
          <div><h2>{copy.menu}</h2><Link to="/#menu">{copy.catalog}</Link><Link to="/#sets">{editorial.flagship[locale]}</Link><Link to="/#drops">{editorial.drops[locale]}</Link><Link to="/#faq">{copy.faq}</Link></div>
          <div><h2>{copy.contacts}</h2><a href={`tel:${callCenter}`}>Yapiko · {callCenter}</a><p>{copy.daily} {deliveryPolicy.hours}</p><Link to="/#delivery">{copy.locations}</Link><a href={deliverySources.home}>{copy.official}</a><p>{copy.demoNote}</p></div>
          <div><h2>{editorial.share[locale]}</h2><a href={`https://t.me/share/url?url=${shareUrl}`} target="_blank" rel="noopener noreferrer">Telegram <ArrowUpRight size={14} aria-hidden="true" /></a><a href={`https://wa.me/?text=${shareUrl}`} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} aria-hidden="true" /></a></div>
        </div>
        <Link to="/#top" className="footer-wordmark" aria-label={copy.backHome}><BrandLogo size="100%" decorative /></Link>
        <p className="footer-copyright">© Yapiko Kyiv</p>
      </div>
    </footer>
  )
}
