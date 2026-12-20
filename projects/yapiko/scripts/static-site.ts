import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import type { Product } from '../src/data/menu'
import { productMetadata } from '../src/components/productPresentation'
import { strings } from '../src/i18n/strings'
import { heroImage, portraitHeroImage, portraitHeroMedia, productDetailImageSizes, productImageSrcSet } from '../src/image-sources'
import { productUrlPath, publicationUrl } from '../src/site-paths'

function pathPrefix(path: string) {
  const prefix = path.endsWith('/') ? path : `${path}/`
  if (!/^\/(?:[a-z0-9_~.-]+\/)*$/i.test(prefix) || prefix.split('/').some(segment => segment === '.' || segment === '..')) {
    throw new Error('YAPIKO_BASE_PATH must be an absolute URL path such as /portfolio/yapiko/.')
  }
  return prefix
}

export function siteSettings(env: Record<string, string>) {
  const configured = env.YAPIKO_PUBLIC_URL ? new URL(env.YAPIKO_PUBLIC_URL) : undefined
  if (configured && (!['http:', 'https:'].includes(configured.protocol) || configured.username || configured.password || configured.search || configured.hash)) {
    throw new Error('YAPIKO_PUBLIC_URL must be a public HTTP(S) URL without credentials, query parameters or a fragment.')
  }
  const declared = env.YAPIKO_BASE_PATH ? pathPrefix(env.YAPIKO_BASE_PATH) : undefined
  const published = configured ? pathPrefix(configured.pathname) : undefined
  if (declared && published && declared !== published) {
    throw new Error('YAPIKO_BASE_PATH must match the path of YAPIKO_PUBLIC_URL.')
  }
  const base = declared ?? published ?? '/'
  const publicUrl = configured ? new URL(base, configured.origin).href : undefined
  return { base, publicUrl }
}

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, char => entities[char])
}

type Metadata = { title: string; description: string; canonical?: string; image: string; preloads?: string[] }

function preloadImage(href: string, attributes: Record<string, string> = {}) {
  const extra = Object.entries(attributes).map(([name, value]) => ` ${name}="${escapeHtml(value)}"`).join('')
  return `    <link rel="preload" as="image" href="${escapeHtml(href)}"${extra} />`
}

function renderHtml(template: string, meta: Metadata) {
  const canonical = meta.canonical ? [
    `    <link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `    <meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
  ] : []
  const tags = {
    'name="description"': meta.description,
    'name="robots"': meta.canonical ? 'index,follow' : 'noindex',
    'property="og:title"': meta.title,
    'property="og:description"': meta.description,
    'property="og:image"': meta.image,
  }
  let html = template.replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(meta.title)}</title>`)
  for (const [attribute, content] of Object.entries(tags)) {
    const tag = new RegExp(`<meta ${attribute} content="[^"]*"\\s*/?>`)
    html = html.replace(tag, () => `<meta ${attribute} content="${escapeHtml(content)}" />`)
  }
  const links = [...canonical, ...(meta.preloads ?? [])]
  if (links.length) html = html.replace('  </head>', `${links.join('\n')}\n  </head>`)
  return html
}

export function staticSite({ base, publicUrl }: ReturnType<typeof siteSettings>, contentPolicy: string): Plugin {
  return {
    name: 'yapiko-static-pages',
    apply: 'build',
    transformIndexHtml: {
      // This policy also applies on static hosts that cannot send custom headers.
      order: 'pre',
      handler: () => [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: contentPolicy }, injectTo: 'head-prepend' },
        { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' },
      ],
    },
    writeBundle({ dir }) {
      if (!dir) throw new Error('Static pages require a build output directory.')
      const template = readFileSync(join(dir, 'index.html'), 'utf8')
      const menuDir = new URL('../src/data/menu/', import.meta.url)
      const products = readdirSync(menuDir).filter(file => file.endsWith('.json')).sort().flatMap(file =>
        JSON.parse(readFileSync(new URL(file, menuDir), 'utf8')) as Product[],
      )
      const routes = ['/']
      const copy = strings.uk
      const image = publicUrl ? new URL('brand/yapiko-social.png', publicUrl).href : `${base}brand/yapiko-social.png`
      const canonicalFor = (route: string) => publicUrl ? publicationUrl(publicUrl, route) : undefined
      const writePage = (file: string, metadata: Omit<Metadata, 'image'>) =>
        writeFileSync(join(dir, file), renderHtml(template, { ...metadata, image }))

      writePage('index.html', {
        title: copy.pageTitle, description: copy.pageDescription, canonical: canonicalFor('/'),
        preloads: [
          preloadImage(`${base}brand/yapiko-logo.svg`, { fetchpriority: 'high' }),
          preloadImage(`${base}${portraitHeroImage}`, { media: portraitHeroMedia }),
          preloadImage(`${base}${heroImage}`, { media: `not all and ${portraitHeroMedia}` }),
        ],
      })
      for (const product of products) {
        const route = productUrlPath(product.slug)
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) || routes.includes(route)) {
          throw new Error(`Invalid or duplicate product slug: ${product.slug}`)
        }
        const directory = route.slice(1, -1)
        mkdirSync(join(dir, directory), { recursive: true })
        const srcSet = productImageSrcSet(product)
        const attributes: Record<string, string> = { fetchpriority: 'high' }
        if (srcSet) {
          attributes.imagesrcset = srcSet
          attributes.imagesizes = productDetailImageSizes
        }
        writePage(`${directory}/index.html`, {
          ...productMetadata(product, 'uk', copy), canonical: canonicalFor(route),
          preloads: product.image ? [preloadImage(product.image, attributes)] : [],
        })
        routes.push(route)
      }
      writePage('404.html', { title: `${copy.pageNotFound} | Yapiko`, description: copy.missingProduct })
      writeFileSync(join(dir, '.nojekyll'), '')
      const robots = ['User-agent: *', 'Allow: /']
      if (publicUrl) {
        const sitemap = routes.map(route => `  <url><loc>${escapeHtml(publicationUrl(publicUrl, route))}</loc></url>`)
        writeFileSync(join(dir, 'sitemap.xml'), [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          ...sitemap,
          '</urlset>',
          '',
        ].join('\n'))
        robots.push(`Sitemap: ${new URL('sitemap.xml', publicUrl).href}`)
      }
      writeFileSync(join(dir, 'robots.txt'), [...robots, ''].join('\n'))
    },
  }
}
