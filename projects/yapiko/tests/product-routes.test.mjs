import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { matchPath } from 'react-router'
import { createServer } from 'vite'

let vite
let menu
let productMetadata
let strings

before(async () => {
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
  })
  menu = await vite.ssrLoadModule('/src/data/menu.ts')
  productMetadata = (await vite.ssrLoadModule('/src/components/productPresentation.ts')).productMetadata
  strings = (await vite.ssrLoadModule('/src/i18n/strings.ts')).strings
})

after(async () => {
  await vite?.close()
})

test('every catalogue item resolves from a unique internal path', () => {
  const paths = new Set()
  assert.ok(menu.products.length > 0)
  for (const product of menu.products) {
    assert.match(product.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.equal(Object.hasOwn(product, 'source'), false)
    const path = menu.productPath(product)
    const route = matchPath('/menu/:slug', path)
    assert.equal(menu.findProduct(route?.params.slug ?? ''), product)
    paths.add(path)
  }
  assert.equal(paths.size, menu.products.length)
  assert.equal(menu.findProduct('missing-item'), undefined)
})

test('generates names and descriptions in each storefront language', () => {
  const product = menu.products[0]
  for (const [locale, copy] of Object.entries(strings)) {
    const metadata = productMetadata(product, locale, copy)
    assert.equal(metadata.title, `${product.name[locale]} — ${copy.productTitleSuffix} | Yapiko`)
    assert.ok(metadata.description.startsWith(product.name[locale]))
    assert.ok(metadata.description.length <= 170)
  }
})

test('adds several portions at once and preserves the cart limit', async () => {
  const { cartReducer } = await vite.ssrLoadModule('/src/state/cart.ts')
  const { MAX_QUANTITY } = await vite.ssrLoadModule('/src/domain/order.ts')
  const id = menu.products[0].id
  const cart = cartReducer({ [id]: 2 }, { type: 'add', id, quantity: 3 })
  assert.deepEqual(cart, { [id]: 5 })
  assert.deepEqual(cartReducer(cart, { type: 'add', id, quantity: MAX_QUANTITY }), { [id]: MAX_QUANTITY })
  assert.equal(cartReducer(cart, { type: 'add', id, quantity: -1 }), cart)
})
