import { useState } from 'react'
import { BrandLogo } from './BrandLogo'

type Props = {
  src?: string
  srcSet?: string
  sizes?: string
  alt?: string
  eager?: boolean
  priority?: boolean
  fadeIn?: boolean
  fallbackLabel: string
  fallbackSize?: number
}

export function ProductPhoto({ src, srcSet, sizes, alt = '', eager = false, priority = eager, fadeIn = false, fallbackLabel, fallbackSize = 24 }: Props) {
  const [failedSource, setFailedSource] = useState<string>()
  const [failedResponsive, setFailedResponsive] = useState<string>()
  if (!src || failedSource === src) {
    return <span className="product-photo-placeholder" role="img" aria-label={fallbackLabel}><BrandLogo variant="mark" size={fallbackSize} decorative /></span>
  }

  const responsive = srcSet && failedResponsive !== srcSet ? srcSet : undefined
  return (
    <img key={fadeIn ? src : undefined} src={src} srcSet={responsive} sizes={responsive ? sizes : undefined}
      alt={alt} width={580} height={580} loading={eager ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined} decoding="async"
      data-photo-status={fadeIn ? 'loading' : undefined}
      onLoad={fadeIn ? event => { event.currentTarget.dataset.photoStatus = 'loaded' } : undefined}
      onError={() => {
        if (responsive) setFailedResponsive(responsive)
        else setFailedSource(src)
      }} />
  )
}
