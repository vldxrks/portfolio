import { publicAsset } from '../public-assets'

const assets = {
  full: publicAsset('brand/yapiko-logo.svg'),
  mark: publicAsset('brand/yapiko-mark.svg'),
} as const

type Props = {
  size?: number | string
  variant?: 'full' | 'mark' | 'monochrome' | 'accent' | 'dark'
  decorative?: boolean
}

export function BrandLogo({ size = 112, variant = 'monochrome', decorative = false }: Props) {
  if (variant === 'full') {
    return <img className="brand-logo brand-logo--full" src={assets.full} alt={decorative ? '' : 'Yapiko'} style={{ width: size }} />
  }

  return (
    <span className={`brand-logo brand-logo--${variant}`} style={{ width: size }}
      role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : 'Yapiko'} aria-hidden={decorative || undefined} />
  )
}
