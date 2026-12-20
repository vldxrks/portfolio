import type { Product } from './data/menu'

export const heroImage = 'images/cinematic-hero.webp'
export const portraitHeroImage = 'images/cinematic-hero-portrait.webp'
export const portraitHeroMedia = '(max-width: 767px) and (max-aspect-ratio: 5/8)'
export const productDetailImageSizes = '(max-width: 767px) min(92vw, 420px), min(46vw, 480px)'

export function productImageSrcSet(product: Product) {
  return product.imageVariants?.map(([width, url]) => `${url} ${width}w`).join(', ')
}
