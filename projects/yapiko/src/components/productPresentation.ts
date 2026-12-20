import type { Product } from '../data/menu'
import { money } from '../domain/money'
import type { Locale } from '../i18n/locales'
import type { Strings } from '../i18n/strings'

export function productPortion(product: Product, locale: Locale, copy: Strings) {
  return [
    product.weightGrams && `${product.weightGrams} ${copy.weightUnit}`,
    product.volumeMl && `${product.volumeMl} ${copy.volumeUnit}`,
    product.pieces && `${product.pieces} ${copy.piecesUnit}`,
    product.portionText?.[locale],
  ].filter(Boolean).join(' · ')
}

export function productMetadata(product: Product, locale: Locale, copy: Strings) {
  const name = product.name[locale]
  const price = money(product.price, locale)
  const facts = [name, productPortion(product, locale, copy), product.priceFrom ? `${copy.basePrice} ${price}` : price]
    .filter(Boolean).join(' · ')
  const details = product.description?.[locale] || product.ingredients[locale]
  const text = details ? `${facts}. ${details}` : facts
  const description = text.length > 170 ? `${text.slice(0, 168).replace(/\s+\S*$/, '')}…` : text
  return { title: `${name} — ${copy.productTitleSuffix} | Yapiko`, description }
}
