import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite
let validateCheckout

before(async () => {
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, ws: false, watch: null },
  })
  const order = await vite.ssrLoadModule('/src/domain/order.ts')
  validateCheckout = order.validateCheckout
})

after(async () => {
  await vite?.close()
})

const delivery = {
  name: 'Олена О’Коннор',
  phone: '+380 (50) 123-45-67',
  zone: 'raiduzhna',
  address: 'вул. Райдужна, 49',
  comment: 'Тест\nДругий рядок',
}

function form(fields) {
  const data = new FormData()
  for (const [field, value] of Object.entries(fields)) data.append(field, value)
  return data
}

test('accepts delivery and pickup details in supported formats', () => {
  assert.deepEqual(validateCheckout(form(delivery), 'delivery'), {})
  const pickup = { name: 'Anna Kowalska', phone: '0501234567', point: 'makiivska' }
  assert.deepEqual(validateCheckout(form(pickup), 'pickup'), {})
})

test('rejects malformed fields, unknown destinations and oversized data', () => {
  const cases = [
    ['name', '123 @ Олена', 'delivery'],
    ['name', '\nОлена', 'delivery'],
    ['phone', '+0501234567', 'delivery'],
    ['phone', '38050123456', 'delivery'],
    ['zone', 'unknown-zone', 'delivery'],
    ['address', 'Райдужна', 'delivery'],
    ['address', '12345', 'delivery'],
    ['address', 'Райдужна, 49\u202e', 'delivery'],
    ['comment', ' '.repeat(301), 'delivery'],
    ['comment', 'hello\u0000', 'delivery'],
    ['point', 'unknown-point', 'pickup'],
  ]
  for (const [field, value, method] of cases) {
    assert.equal(validateCheckout(form({ ...delivery, [field]: value }), method)[field], true, field)
  }
})

test('rejects files and duplicate fields rather than coercing them to text', () => {
  const file = new File(['fixture'], 'fixture.txt')
  assert.equal(validateCheckout(form({ ...delivery, name: file }), 'delivery').name, true)

  const duplicate = form(delivery)
  duplicate.append('phone', '0501234567')
  assert.equal(validateCheckout(duplicate, 'delivery').phone, true)
})
