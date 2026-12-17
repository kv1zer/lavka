const test = require('node:test')
const assert = require('node:assert/strict')
const {
  start,
  buy,
  serve,
  supply,
  simulate,
  expand,
  audit,
  withdraw,
  available,
  weight,
} = require('./engine')
test('Поставка, продажа, отдельный вывод и защита лимита', () => {
  const s = start(),
    b = s.shops[0]
  buy(s, b, 0, 1)
  assert.deepEqual([b.cash, b.stock[0]], [4955, 19])
  serve(s, b)
  assert.deepEqual([b.cash, b.stock[0], available(b)], [5115, 17, 115])
  assert.throws(() => withdraw(s, b, 116))
  withdraw(s, b, 115)
  assert.equal(b.cash, 5000)
  assert.equal(b.spent, 45)
  assert.equal(b.out, 115)
  assert(audit(s))
})
test('Плохие данные, нехватка средств и закрытые товары не меняют игру', () => {
  const s = start(),
    b = s.shops[0]
  for (const q of [-1, 0, 1.5, NaN, 999, Infinity])
    assert.throws(() => buy(s, b, 0, q))
  assert.throws(() => buy(s, b, 7, 1))
  assert.throws(() => expand(s))
  assert.throws(() => simulate(s, 101))
  assert.deepEqual(s, start())
})
test('Пустой склад, пропуск, отказ в автозаказе', () => {
  const s = start(),
    b = s.shops[0]
  simulate(s, 10)
  while (b.stock[b.p] >= b.q) serve(s, b)
  const before = structuredClone(s)
  assert.throws(() => serve(s, b))
  assert.deepEqual(s, before)
  b.rule = { on: true, min: 20, batch: 999 }
  supply(s, b)
  assert.equal(b.cash, before.shops[0].cash)
  assert.equal(s.log.at(-1).t, 5)
  assert(audit(s))
})
test('Автозаказ при равенстве порогу и адаптация', () => {
  const s = start(),
    b = s.shops[0]
  b.rule = { on: true, min: 16, batch: 4 }
  serve(s, b)
  assert.equal(b.stock[0], 20)
  assert.equal(s.log[1].t, 4)
  assert.equal(weight(b.sold[0]), 12)
  assert.equal(weight(50), 40)
  assert(audit(s))
})
test('100 дней сети, независимость филиалов, окно спроса и поиск расхождений', () => {
  const s = start(),
    b = s.shops[0]
  b.rule.on = true
  simulate(s, 1)
  expand(s)
  simulate(s, 6)
  expand(s)
  const second = s.shops[1]
  second.rule.on = true
  const c = b.cash
  serve(s, second)
  assert.equal(b.cash, c)
  simulate(s, 100)
  assert(s.seq > 10000)
  assert(audit(s))
  assert.throws(() => expand(s))
  for (const o of s.shops) {
    assert.equal(o.recent.length, 40)
    const units = Array(8).fill(0)
    for (const r of s.log.filter((r) => r.b === o.id && r.t === 1).slice(-40))
      units[r.p] -= r.q
    assert.deepEqual(o.sold, units)
  }
  for (const k of [
    'id',
    'before',
    'q',
    'p',
    'delta',
    'day',
    't',
    'stock',
    'b',
  ]) {
    const value = s.log[0][k]
    s.log[0][k] = 99999
    assert(!audit(s), k)
    s.log[0][k] = value
  }
  second.stock[2]++
  assert(!audit(s))
})
