import { useState } from 'react'
import { ArrowLeft, ArrowRight, ShoppingBag } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { editorial } from '../data/editorial'
import { categories, categoryPath, menuLabels, productPath, products, type Product } from '../data/menu'
import { clarification, deliveryPolicy, type Zone } from '../data/deliveryAndLocations'
import { MAX_QUANTITY, money } from '../domain/order'
import { productDetailImageSizes, productImageSrcSet } from '../image-sources'
import type { Locale } from '../i18n/locales'
import type { Strings } from '../i18n/strings'
import { ProductPhoto } from './ProductPhoto'
import { productPortion } from './productPresentation'
import { Quantity } from './Quantity'

type CommonProps = { copy: Strings; locale: Locale }
type ProductDetailProps = CommonProps & {
  product: Product
  zone: Zone
  inCart: number
  onAdd: (id: string, quantity: number) => void
}

function ProductDelivery({ zone, copy, locale }: CommonProps & { zone: Zone }) {
  const pending = clarification[locale]
  return (
    <section className="product-delivery" aria-labelledby="product-delivery-title">
      <h2 id="product-delivery-title">{copy.productDelivery}</h2>
      <p className="product-zone">{zone.name[locale]}</p>
      <dl>
        <div><dt>{editorial.deliveryTime[locale]}</dt><dd>{zone.eta === null ? pending : `≈ ${zone.eta} ${copy.minutes}`}</dd></div>
        <div><dt>{editorial.deliveryCost[locale]}</dt><dd>{zone.fee === null ? pending : money(zone.fee, locale)}</dd></div>
        <div><dt>{copy.minimum}</dt><dd>{zone.minimum === null ? pending : money(zone.minimum, locale)}</dd></div>
        <div><dt>{copy.freeFrom}</dt><dd>{zone.freeFrom === null ? pending : money(zone.freeFrom, locale)}</dd></div>
        <div><dt>{copy.pickupDiscount}</dt><dd>{deliveryPolicy.pickupDiscountPercent}%</dd></div>
      </dl>
      <p className="product-payment">{deliveryPolicy.payments.map(payment => payment[locale]).join(' · ')}</p>
      <Link className="product-inline-link" to="/#delivery">{copy.deliveryDetails}<ArrowRight size={16} aria-hidden="true" /></Link>
    </section>
  )
}

function RelatedProducts({ product, copy, locale }: CommonProps & { product: Product }) {
  const others = products.filter(candidate => candidate.id !== product.id && !candidate.categories.includes('merch'))
  const related = others.filter(candidate => candidate.categories.includes(product.categories[0])).slice(0, 4)
  for (const category of ['soft-drinks', 'sauces'] as const) {
    for (const candidate of others) {
      if (related.length === 4) break
      if (candidate.categories.includes(category) && !related.includes(candidate)) related.push(candidate)
    }
  }
  if (!related.length) return null

  return (
    <section className="product-related" aria-labelledby="related-title">
      <h2 id="related-title">{copy.productRelated}</h2>
      <ul>
        {related.map(candidate => (
          <li key={candidate.id}>
            <Link to={productPath(candidate)}>
              <ProductPhoto src={candidate.image} srcSet={productImageSrcSet(candidate)} sizes="(max-width: 767px) 46vw, min(23vw, 350px)" fallbackLabel={copy.noPhoto} />
              <span className="product-related-copy">
                <strong>{candidate.name[locale]}</strong>
                <span>{candidate.priceFrom && `${copy.basePrice} `}{money(candidate.price, locale)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ProductDetail({ product, zone, copy, locale, inCart, onAdd }: ProductDetailProps) {
  const [selection, setSelection] = useState(1)
  const location = useLocation()
  const category = categories.find(item => item.id === product.categories[0])
  const name = product.name[locale]
  const portion = productPortion(product, locale, copy)
  const menuUrl = category ? categoryPath(category.id) : '/#menu'
  const savedQuery: unknown = location.state?.menuSearch
  const backTo = typeof savedQuery === 'string' && (savedQuery === '' || savedQuery.startsWith('?'))
    ? { pathname: '/', search: savedQuery, hash: '#menu' }
    : menuUrl
  const available = MAX_QUANTITY - inCart
  const quantity = Math.max(1, Math.min(selection, available))
  const ingredients = product.ingredients[locale]
  const components = product.categories.some(item => item === 'sets' || item === 'party')
    ? ingredients.split(';').map(item => item.trim()).filter(Boolean)
    : []
  const description = product.description?.[locale]
  const allergens = product.allergens?.[locale]

  function addSelection() {
    if (available < 1) return
    onAdd(product.id, quantity)
    setSelection(1)
  }

  return (
    <article className="product-detail shell">
      <nav className="product-breadcrumbs" aria-label={copy.breadcrumbs}>
        <ol>
          <li><Link to="/">{copy.home}</Link></li>
          {category && <li><Link to={menuUrl}>{category.label[locale]}</Link></li>}
          <li aria-current="page">{name}</li>
        </ol>
      </nav>
      <Link className="product-inline-link product-back" to={backTo}><ArrowLeft size={16} aria-hidden="true" />{copy.backToMenu}</Link>
      <div className="product-detail-grid">
        <div className="product-detail-media">
          <ProductPhoto src={product.image} srcSet={productImageSrcSet(product)} sizes={productDetailImageSizes}
            alt={name} eager fallbackLabel={copy.noPhoto} fallbackSize={68} />
        </div>
        <div className="product-detail-info">
          {product.tags.length > 0 && (
            <ul className="product-detail-tags">
              {product.tags.map(tag => <li key={tag}>{menuLabels[tag][locale]}</li>)}
            </ul>
          )}
          <h1>{name}</h1>
          <div className="product-unit-price">
            {product.priceFrom && <span>{copy.basePrice}</span>}
            <strong>{money(product.price, locale)}</strong>
            {product.referencePrice !== undefined && <del>{money(product.referencePrice, locale)}</del>}
          </div>
          {portion && <p className="product-portion">{copy.serving} · {portion}</p>}
          {description && <section className="product-facts"><h2>{copy.aboutProduct}</h2><p>{description}</p></section>}
          {(ingredients || !product.categories.includes('merch')) && (
            <section className="product-facts">
              <h2>{copy.composition}</h2>
              {components.length > 1
                ? <ul>{components.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
                : <p>{ingredients || copy.noIngredients}</p>}
            </section>
          )}
          {allergens && <section className="product-facts"><h2>{copy.allergens}</h2><p>{allergens}</p></section>}
          {product.priceFrom && <p className="product-price-note">{copy.basePriceNote}</p>}
          <div className="product-purchase">
            <Quantity label={copy.quantity} value={quantity} copy={copy} minimum={1} maximum={available}
              onDecrease={() => setSelection(quantity - 1)} onIncrease={() => setSelection(quantity + 1)} />
            <div className="product-selection-total">
              <span>{copy.total}</span>
              <output>{product.priceFrom && `${copy.basePrice} `}{money(product.price * quantity, locale)}</output>
            </div>
            <button className="button primary product-add" type="button" disabled={available < 1} onClick={addSelection}>
              <ShoppingBag size={18} aria-hidden="true" />{copy.addToCart}
            </button>
            {available < 1 && <p className="product-limit" role="status">{copy.cartLimit}</p>}
          </div>
          <ProductDelivery zone={zone} copy={copy} locale={locale} />
        </div>
      </div>
      <RelatedProducts product={product} copy={copy} locale={locale} />
    </article>
  )
}

export function ProductNotFound({ copy }: { copy: Strings }) {
  return (
    <section className="product-not-found shell">
      <p className="eyebrow">404</p>
      <h1 className="display">{copy.pageNotFound}</h1>
      <p>{copy.missingProduct}</p>
      <Link className="button primary" to="/#menu"><ArrowLeft size={17} aria-hidden="true" />{copy.backToMenu}</Link>
    </section>
  )
}
