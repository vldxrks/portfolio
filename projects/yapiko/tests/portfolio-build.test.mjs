import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { build } from 'vite'

test('generates direct product pages and SEO for a portfolio subdirectory', async () => {
  const outDir = await mkdtemp(join(tmpdir(), 'yapiko-portfolio-test-'))
  const previousUrl = process.env.YAPIKO_PUBLIC_URL
  const previousBase = process.env.YAPIKO_BASE_PATH
  const base = '/portfolio/yapiko/'
  const publicUrl = `https://portfolio.example${base}`
  process.env.YAPIKO_PUBLIC_URL = publicUrl
  delete process.env.YAPIKO_BASE_PATH
  const read = name => readFile(join(outDir, name), 'utf8')
  try {
    await build({ logLevel: 'warn', build: { outDir, emptyOutDir: true } })
    const [home, product, notFound, sitemap, headers] = await Promise.all([
      read('index.html'), read('menu/sushi-losos/index.html'), read('404.html'), read('sitemap.xml'), read('_headers'),
    ])
    const routes = await readdir(join(outDir, 'menu'))
    const productUrl = `${publicUrl}menu/sushi-losos/`
    assert.ok(routes.length > 0)
    assert.equal((sitemap.match(/<loc>/g) ?? []).length, routes.length + 1)
    assert.ok(home.includes(`rel="canonical" href="${publicUrl}"`))
    assert.ok(home.includes(`rel="preload" as="image" href="${base}brand/yapiko-logo.svg" fetchpriority="high"`))
    assert.ok(home.includes(`href="${base}images/cinematic-hero-portrait.webp" media="`))
    assert.ok(home.includes(`href="${base}images/cinematic-hero.webp" media="not all and `))
    assert.ok(product.includes('<title>Суші лосось — купити в Києві | Yapiko</title>'))
    assert.ok(product.includes(`rel="canonical" href="${productUrl}"`))
    assert.ok(product.includes(`property="og:image" content="${publicUrl}brand/yapiko-social.png"`))
    assert.ok(product.includes(`href="${base}brand/favicon.png"`))
    assert.ok(product.includes(`src="${base}assets/`))
    assert.ok(product.includes('http-equiv="Content-Security-Policy"'))
    assert.match(product, /rel="preload" as="image" href="https:\/\/yapiko\.ua\/[^\"]+" fetchpriority="high" imagesrcset="[^\"]+" imagesizes="[^\"]+"/)
    assert.ok(notFound.includes('name="robots" content="noindex"'))
    assert.ok(!notFound.includes('rel="canonical"'))
    assert.ok(!notFound.includes('rel="preload" as="image"'))
    assert.ok(sitemap.includes(`<loc>${productUrl}</loc>`))
    assert.ok(!sitemap.includes('404.html'))
    assert.ok(headers.includes("frame-ancestors 'none'"))
    assert.ok((await read('robots.txt')).includes(`Sitemap: ${publicUrl}sitemap.xml`))
  } finally {
    if (previousUrl === undefined) delete process.env.YAPIKO_PUBLIC_URL
    else process.env.YAPIKO_PUBLIC_URL = previousUrl
    if (previousBase === undefined) delete process.env.YAPIKO_BASE_PATH
    else process.env.YAPIKO_BASE_PATH = previousBase
    await rm(outDir, { recursive: true, force: true })
  }
})
