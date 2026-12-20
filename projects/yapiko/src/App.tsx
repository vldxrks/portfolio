import { useEffect, useLayoutEffect, useReducer, useRef, useState, type PointerEvent } from 'react'
import { Link, useLocation, useMatch } from 'react-router'
import { ArrowDown, ArrowUpRight, ChevronDown, MapPin, Menu, ShoppingBag } from 'lucide-react'
import { BrandLogo } from './components/BrandLogo'
import { ProductDetail, ProductNotFound } from './components/ProductDetail'
import { productMetadata } from './components/productPresentation'
import { findProduct, productPath } from './data/menu'
import { CartDrawer } from './components/CartDrawer'
import { Catalog } from './components/Catalog'
import { Craft, Delivery, Drops, Flagship, Footer, Manifesto } from './components/EditorialSections'
import { useScrollReveal } from './components/useScrollReveal'
import { DeliveryMarquee } from './components/DeliveryMarquee'
import { useScrollMotion } from './components/useScrollMotion'
import { callCenter, city, deliveryPolicy, zones, type Zone } from './data/deliveryAndLocations'
import { editorial } from './data/editorial'
import { heroImage, portraitHeroImage, portraitHeroMedia } from './image-sources'
import { isLocale, loadLocale, localeNames, saveLocale, socialLocales } from './i18n/locales'
import { publicAsset } from './public-assets'
import { publicationUrl } from './site-paths'
import { money, quote } from './domain/order'
import { strings } from './i18n/strings'
import { cartReducer, loadCart, saveCart } from './state/cart'

function moveHeroAction(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const bounds = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--action-x', `${(event.clientX - bounds.left - bounds.width / 2) * .13}px`)
  event.currentTarget.style.setProperty('--action-y', `${(event.clientY - bounds.top - bounds.height / 2) * .22}px`)
}

export default function App() {
  const [locale, setLocale] = useState(loadLocale)
  const [zone, setZone] = useState<Zone>(zones[0])
  const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart)
  const [cartOpen, setCartOpen] = useState(false)
  const { pathname, hash } = useLocation()
  const previousLocation = useRef({ pathname, hash })
  const productMatch = useMatch('/menu/:slug')
  const product = productMatch?.params.slug ? findProduct(productMatch.params.slug) : undefined
  const home = pathname === '/'
  const copy = strings[locale]
  const summary = quote(cart, zone, 'delivery')

  const scene = useScrollMotion(pathname)
  useScrollReveal(pathname)
  useLayoutEffect(() => {
    const pathChanged = previousLocation.current.pathname !== pathname
    const hashChanged = previousLocation.current.hash !== hash
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else if (pathChanged || hashChanged) window.scrollTo({ top: 0, behavior: 'instant' })
    if (pathChanged && !target) {
      document.getElementById('page-content')?.focus({ preventScroll: true })
    }
    previousLocation.current = { pathname, hash }
  }, [pathname, hash])
  useEffect(() => { saveCart(cart) }, [cart])
  useEffect(() => {
    document.documentElement.lang = locale
    const titleAndDescription = product ? productMetadata(product, locale, copy)
      : home ? { title: copy.pageTitle, description: copy.pageDescription }
      : { title: `${copy.pageNotFound} | Yapiko`, description: copy.missingProduct }
    document.title = titleAndDescription.title
    const publicUrl = import.meta.env.YAPIKO_SITE_URL
    const canonical = publicUrl && (home || product)
      ? publicationUrl(publicUrl, product ? productPath(product) : '/')
      : undefined
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    let socialUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    if (canonical) {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link')
        canonicalLink.rel = 'canonical'
        document.head.append(canonicalLink)
      }
      if (!socialUrl) {
        socialUrl = document.createElement('meta')
        socialUrl.setAttribute('property', 'og:url')
        document.head.append(socialUrl)
      }
      canonicalLink.href = canonical
      socialUrl.content = canonical
    } else {
      canonicalLink?.remove()
      socialUrl?.remove()
    }
    const tags = {
      'meta[name="description"]': titleAndDescription.description,
      'meta[name="robots"]': canonical ? 'index,follow' : 'noindex',
      'meta[property="og:title"]': titleAndDescription.title,
      'meta[property="og:description"]': titleAndDescription.description,
      'meta[property="og:locale"]': socialLocales[locale],
    }
    for (const [selector, content] of Object.entries(tags)) {
      document.querySelector(selector)?.setAttribute('content', content)
    }
    saveLocale(locale)
  }, [locale, copy, product, home])

  return (
    <div id="top" className={product ? 'product-route' : undefined} ref={scene}>
      <div className="reading-progress" aria-hidden="true"><span /></div>
      <a className="skip-link" href={home ? '#menu' : '#page-content'}>{home ? copy.skip : copy.skipContent}</a>
      <header className="site-header shell">
        <Link className="brand" to="/#top" aria-label={copy.backHome}>
          <BrandLogo size={112} decorative />
        </Link>
        <nav className="site-nav" aria-label={copy.menu}>
          <Link to="/#menu">{copy.menu}</Link><Link to="/#sets">{editorial.flagship[locale]}</Link><Link to="/#delivery">{copy.delivery}</Link>
        </nav>
        <div className="header-actions">
          <details className="mobile-nav" onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return
            event.currentTarget.open = false
            event.currentTarget.querySelector('summary')?.focus()
          }}>
            <summary aria-label={copy.menu}><Menu size={22} aria-hidden="true" /></summary>
            <nav className="mobile-nav-panel" aria-label={copy.menu} onClick={event => {
              if (!(event.target instanceof Element) || !event.target.closest('a')) return
              const menu = event.currentTarget.closest('details')
              if (!menu) return
              menu.open = false
              menu.querySelector('summary')?.focus({ preventScroll: true })
            }}>
              <Link className="mobile-nav-brand" to="/#top" aria-label={copy.backHome}><BrandLogo size={108} decorative /></Link>
              <Link to="/#menu">{copy.catalog}</Link>
              <Link to="/#sets">{editorial.flagship[locale]}</Link>
              <Link to="/#delivery">{copy.deliveryTitle}</Link>
              <Link to="/#contacts">{copy.contacts}</Link>
            </nav>
          </details>
          <label className="location">
            <MapPin size={16} aria-hidden="true" />
            <select value={zone.id} aria-label={copy.location} onChange={event => {
              const next = zones.find(option => option.id === event.target.value)
              if (next) setZone(next)
            }}>
              {zones.map(option => <option key={option.id} value={option.id}>{city.name[locale]} · {option.name[locale]}</option>)}
            </select>
          </label>
          <label className="language">
            <select aria-label={copy.language} value={locale} onChange={event => { if (isLocale(event.target.value)) setLocale(event.target.value) }}>
              {Object.entries(localeNames).map(([code, label]) => <option value={code} key={code}>{label}</option>)}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>
          <button type="button" className="header-cart" onClick={() => setCartOpen(true)} aria-label={`${copy.cart}, ${summary.count}`}>
            <ShoppingBag size={18} aria-hidden="true" /><span className="cart-label">{copy.cart}</span><span className="count"><span key={summary.count}>{summary.count}</span></span>
          </button>
        </div>
      </header>

      <main id="page-content" tabIndex={-1}>
        {home ? <>
          <section className="hero-root" aria-labelledby="hero-title">
            <div className="hero-atmosphere" aria-hidden="true" />
            <picture className="hero-image">
              <source media={portraitHeroMedia} srcSet={publicAsset(portraitHeroImage)} />
              <img src={publicAsset(heroImage)} alt="" width={1536} height={1024} />
            </picture>
            <div className="hero-layout shell">
              <div className="hero-content">
                <p className="eyebrow"><span className="status-dot"></span>{editorial.hero[locale]}</p>
                <h1 id="hero-title"><BrandLogo size="clamp(232px, 54vw, 780px)" /></h1>
                <div className="hero-action" onPointerMove={moveHeroAction} onPointerLeave={event => {
                  event.currentTarget.style.removeProperty('--action-x')
                  event.currentTarget.style.removeProperty('--action-y')
                }}>
                  <a className="button primary hero-cta" href="#menu">{copy.toMenu}<ArrowDown size={18} aria-hidden="true" /></a>
                </div>
              </div>
              <div className="hero-meta">
                <a href="#delivery"><MapPin size={17} aria-hidden="true" />{city.name[locale]} · {copy.from} {deliveryPolicy.fromMinutes} {copy.minutes}</a>
                <a className="hero-scroll-cue" href="#manifesto" aria-label={editorial.manifestoLabel[locale]}><ArrowDown size={17} aria-hidden="true" /></a>
                <a href={`tel:${callCenter}`}>Yapiko · {callCenter}<ArrowUpRight size={17} aria-hidden="true" /></a>
              </div>
            </div>
          </section>
          <DeliveryMarquee locale={locale} />
          <Manifesto locale={locale} />
          <Catalog cart={cart} copy={copy} locale={locale} dispatch={dispatch} />
          <Flagship cart={cart} copy={copy} locale={locale} dispatch={dispatch} />
          <Craft locale={locale} />
          <Drops locale={locale} copy={copy} />
          <Delivery locale={locale} copy={copy} zone={zone} onZone={setZone} />
        </> : product ? (
          <ProductDetail key={product.id} product={product} zone={zone} copy={copy} locale={locale}
            inCart={cart[product.id] ?? 0} onAdd={(id, quantity) => {
              dispatch({ type: 'add', id, quantity })
              setCartOpen(true)
            }} />
        ) : <ProductNotFound copy={copy} />}
      </main>
      <Footer locale={locale} copy={copy} />

      {!product && <div className="mobile-cart">
        <button type="button" className="button primary full" onClick={() => setCartOpen(true)}>
          <ShoppingBag size={19} aria-hidden="true" />{copy.cart}<span className="count"><span key={summary.count}>{summary.count}</span></span>
          <span className="mobile-total">{money(summary.subtotal, locale)}</span>
        </button>
      </div>}

      {cartOpen && <CartDrawer cart={cart} copy={copy} locale={locale} zone={zone}
        onZone={setZone} onClose={() => setCartOpen(false)} dispatch={dispatch} />}
    </div>
  )
}
