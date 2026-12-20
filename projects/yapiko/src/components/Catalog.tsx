import { useId, useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Search, X } from 'lucide-react'
import { categories, menuLabels, productPath, products, type CategoryId } from '../data/menu'
import { money, type Cart } from '../domain/order'
import { productImageSrcSet } from '../image-sources'
import type { Locale } from '../i18n/locales'
import type { Strings } from '../i18n/strings'
import { ProductAction, type CartDispatch } from './ProductAction'
import { productPortion } from './productPresentation'
import { ProductPhoto } from './ProductPhoto'

type Props = { cart: Cart; copy: Strings; locale: Locale; dispatch: CartDispatch }
const pageSize = 24

function searchKey(value: string, locale: Locale) {
  return value.toLocaleLowerCase(locale).normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/ł/g, 'l').replace(/[’']/g, '')
}

export function Catalog({ cart, copy, locale, dispatch }: Props) {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const category = categories.find(item => item.id === params.get('category'))?.id ?? 'all'
  const search = (params.get('q') ?? '').slice(0, 100)
  const shown = Number(params.get('shown'))
  const visible = Number.isInteger(shown) ? Math.min(Math.max(pageSize, shown), products.length) : pageSize
  const backState = { menuSearch: location.search }
  const gridId = useId()
  const grid = useRef<HTMLDivElement>(null)
  const query = searchKey(search.trim(), locale)
  const bento = category === 'all' && !query
  const results = products.filter(product => {
    if (category !== 'all' && !product.categories.includes(category)) return false
    return !query || searchKey(`${product.name[locale]} ${product.ingredients[locale]} ${product.name.uk}`, locale).includes(query)
  })

  useLayoutEffect(() => {
    const container = grid.current
    if (!container || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue
        if (target.dataset.cardReveal === 'pending') target.dataset.cardReveal = 'shown'
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -24px' })

    const cards = container.querySelectorAll<HTMLElement>('.product:not([data-card-reveal="shown"]):not([data-card-reveal="static"])')
    const viewportHeight = window.innerHeight
    const initiallyVisible = new Set(Array.from(cards).filter(card => !card.dataset.cardReveal && card.getBoundingClientRect().top < viewportHeight))
    for (const card of cards) {
      if (initiallyVisible.has(card)) {
        card.dataset.cardReveal = 'static'
      } else {
        card.dataset.cardReveal = 'pending'
        observer.observe(card)
      }
    }
    return () => observer.disconnect()
  }, [category, query, visible, locale])

  function updateMenu(field: string, value: string) {
    const next = new URLSearchParams(location.search)
    if (value) next.set(field, value)
    else next.delete(field)
    if (field !== 'shown') next.delete('shown')
    navigate({ pathname: '/', search: next.toString(), hash: location.hash }, { replace: true })
  }

  return (
    <section className="menu-showcase-root section-pad shell" id="menu" aria-labelledby="menu-title">
      <div className="catalog-heading">
        <h2 id="menu-title">{copy.catalog}</h2>
        <div className="search">
          <Search size={18} aria-hidden="true" />
          <input type="search" aria-label={copy.search} placeholder={copy.search} value={search} maxLength={100} onChange={event => updateMenu('q', event.target.value)} />
          {search && <button type="button" aria-label={copy.clearSearch} onClick={() => updateMenu('q', '')}><X size={17} aria-hidden="true" /></button>}
        </div>
      </div>
      <div className="menu-filter">
        <div className="categories" role="group" aria-label={copy.categories}>
          <button type="button" aria-pressed={category === 'all'} onClick={() => updateMenu('category', '')}>{copy.all}</button>
          {categories.map(({ id, label }) => (
            <button type="button" key={id} aria-pressed={category === id} onClick={() => updateMenu('category', id)}>{label[locale]}</button>
          ))}
        </div>
      </div>
      <p className="catalogue-note">{copy.catalogueNote}</p>
      {results.length === 0 && <p className="empty-result" role="status">{copy.emptySearch}</p>}
      <div className="product-grid" id={gridId} ref={grid} data-bento={bento}
        onAnimationEnd={event => {
          if (event.animationName === 'catalogue-card-arrive' && event.target instanceof HTMLElement) {
            event.target.dataset.cardReveal = 'static'
          }
        }}
        onFocus={event => {
          const card = event.target.closest<HTMLElement>('.product[data-card-reveal]')
          if (card) card.dataset.cardReveal = 'static'
        }}>
        {results.slice(0, visible).map((product, index) => {
          const name = product.name[locale]
          const portion = productPortion(product, locale, copy)
          const photoSet = productImageSrcSet(product)
          const widePhoto = bento && (index === 0 || index === 5)
          const desktopSize = widePhoto ? 'min(46vw, 720px)' : bento ? 'min(23vw, 360px)' : 'min(31vw, 480px)'
          return (
            <article className="product" data-card-stagger={index % 4} key={product.id}>
              <div className="product-media">
                <Link className="product-photo-link" to={productPath(product)} state={backState} tabIndex={-1} aria-hidden="true">
                  <ProductPhoto src={product.image} srcSet={photoSet} sizes={`(max-width: 767px) 46vw, ${desktopSize}`}
                    fadeIn fallbackLabel={copy.noPhoto} />
                </Link>
                {product.tags.length > 0 && <div className="product-tags">{product.tags.map(tag => (
                  <span className="product-tag" key={tag}>{menuLabels[tag][locale]}</span>
                ))}</div>}
              </div>
              <div className="product-content">
                {portion && <span className="portion">{portion}</span>}
                <h3><Link to={productPath(product)} state={backState}>{name}</Link></h3>
                {product.categories.includes('merch') && !product.ingredients[locale] ? <span /> : (
                  <details className="product-ingredients">
                    <summary>{copy.composition}</summary>
                    <p>{product.ingredients[locale] || copy.noIngredients}</p>
                  </details>
                )}
                <div className="product-bottom">
                  <div className="price">
                    {product.priceFrom && <span className="price-from">{copy.basePrice}</span>}
                    {money(product.price, locale)}
                    {product.referencePrice !== undefined && <del>{money(product.referencePrice, locale)}</del>}
                  </div>
                  <ProductAction id={product.id} name={name} cart={cart} dispatch={dispatch} copy={copy} />
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {results.length > visible && <button className="button more-products" type="button" aria-controls={gridId}
        onClick={() => updateMenu('shown', String(visible + pageSize))}>{copy.more} <span>{visible} / {results.length}</span></button>}
    </section>
  )
}
