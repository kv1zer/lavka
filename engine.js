const goods = [
  ['Молоко', 'Молочное', 45, 80],
  ['Хлеб', 'Выпечка', 25, 45],
  ['Яблоко', 'Фрукты', 18, 35],
  ['Сок', 'Напитки', 55, 95],
  ['Сыр', 'Молочное', 100, 165],
  ['Круассан', 'Выпечка', 40, 75],
  ['Банан', 'Фрукты', 22, 42],
  ['Кофе', 'Напитки', 65, 135],
]
const types = [
  'Поставка',
  'Продажа',
  'Вывод',
  'Расширение',
  'Автозаказ',
  'Отказ поставщика',
  'Упущенная продажа',
]
const stages = ['Ларёк', 'Магазин', 'Сеть'],
  goals = [15, 100],
  costs = [1500, 6500]
function storeAt(id) {
  return {
    id,
    name: id ? 'Парковая' : 'Центральная',
    cash: id ? 2500 : 5000,
    rev: 0,
    spent: 0,
    out: 0,
    sales: 0,
    rule: { on: false, min: 5, batch: 20 },
    stock: goods.map((g, i) =>
      id || i < 6 ? [18, 24, 16, 12, 10, 14, 20, 20][i] : 0,
    ),
    recent: [],
    sold: goods.map(() => 0),
    guest: 0,
    p: 0,
    q: 2,
  }
}
function start() {
  return { day: 1, stage: 0, shops: [storeAt(0)], seed: 4523, seq: 0, log: [] }
}
function count(s) {
  return s.stage ? 8 : 6
}
function weight(n) {
  return 10 + Math.min(n, 30)
}
function random(s) {
  s.seed = (1664525 * s.seed + 1013904223) >>> 0
  return s.seed / 4294967296
}
function next(s, b) {
  const w = b.sold.slice(0, count(s)).map(weight)
  let r = random(s) * w.reduce((a, v) => a + v, 0)
  b.p = w.findIndex((v) => (r -= v) < 0)
  b.q = 1 + Math.floor(random(s) * 3)
  b.guest = (b.guest + 1) % 6
}
function record(s, b, t, p, q, delta) {
  const row = {
    id: ++s.seq,
    day: s.day,
    b: b.id,
    t,
    p,
    q,
    request: t === 5 ? b.rule.batch : t === 6 ? b.q : 0,
    delta,
    before: b.cash,
    stock: b.stock[p] ?? null,
  }
  b.cash += delta
  if (p >= 0) b.stock[p] += q
  if (t === 1) {
    b.sales++
    b.rev += delta
    b.sold[p] -= q
    b.recent.push({ p, n: -q })
    if (b.recent.length > 40) {
      const expired = b.recent.shift()
      b.sold[expired.p] -= expired.n
    }
  } else if (t === 2) b.out -= delta
  else b.spent -= delta
  s.log.push(row)
}
function check(ok, msg) {
  if (!ok) throw Error(msg)
}
function valid(n, max = 999) {
  check(
    Number.isInteger(n) && n >= 1 && n <= max,
    'Введите целое число от 1 до ' + max,
  )
}
function buy(s, b, p, q, auto = false) {
  valid(p + 1, count(s))
  valid(q)
  const cost = q * goods[p][2]
  if (cost > b.cash) {
    if (auto) return record(s, b, 5, p, 0, 0)
    throw Error(
      'Не хватает ' + (cost - b.cash) + ' ₽. Партия отменена целиком.',
    )
  }
  record(s, b, auto ? 4 : 0, p, q, -cost)
}
function supply(s, b) {
  if (b.rule.on)
    for (let p = 0; p < count(s); p++)
      if (b.stock[p] <= b.rule.min) buy(s, b, p, b.rule.batch, true)
}
function serve(s, b, skip = false) {
  const { p, q } = b
  if (skip) record(s, b, 6, p, 0, 0)
  else {
    check(
      b.stock[p] >= q,
      'Товара не хватает. Закажите партию или пропустите покупателя.',
    )
    record(s, b, 1, p, -q, q * goods[p][3])
    if (b.rule.on && b.stock[p] <= b.rule.min) buy(s, b, p, b.rule.batch, true)
  }
  next(s, b)
}
function available(b) {
  return Math.max(0, Math.min(b.cash - 500, b.rev - b.spent - b.out))
}
function withdraw(s, b, n) {
  valid(n, available(b))
  record(s, b, 2, -1, 0, -n)
}
function expand(s) {
  const b = s.shops[0],
    i = s.stage
  check(
    i < 2 && b.sales >= goals[i] && b.cash >= costs[i] + 500,
    'Проверьте число продаж и резерв 500 ₽',
  )
  record(s, b, 3, -1, 0, -costs[i])
  if (i) s.shops.push(storeAt(1))
  s.stage++
}
function simulate(s, n) {
  valid(n, 100)
  for (let d = 0; d < n; d++) {
    for (const b of s.shops) {
      supply(s, b)
      for (let j = 0; j < (s.stage ? 50 : 25); j++)
        serve(s, b, b.stock[b.p] < b.q)
    }
    s.day++
  }
}
// Replay transactions from opening balances, without using the live mutation functions.
function audit(s) {
  const a = [storeAt(0)]
  let i = 0,
    stage = 0,
    day = 1
  for (const r of s.log) {
    const b = a[r.b],
      g = goods[r.p]
    if (
      ++i !== r.id ||
      !b ||
      b.cash !== r.before ||
      (b.stock[r.p] ?? null) !== r.stock
    )
      return false
    if (
      ![r.day, r.t, r.b, r.q, r.delta, r.p, r.request].every(
        Number.isSafeInteger,
      ) ||
      r.day < day ||
      r.day > s.day
    )
      return false
    day = r.day
    if (r.t === 2 || r.t === 3) {
      if (r.p !== -1 || r.q || r.delta >= 0) return false
    } else if (!g || (!stage && r.p >= 6)) return false
    switch (r.t) {
      case 1:
        if (r.q >= 0 || r.q < -3 || r.delta !== -r.q * g[3]) return false
        b.rev += r.delta
        b.sales++
        break
      case 2:
        if (-r.delta > available(b)) return false
        b.out -= r.delta
        break
      case 3:
        if (
          r.b ||
          stage >= 2 ||
          b.sales < goals[stage] ||
          -r.delta !== costs[stage] ||
          b.cash + r.delta < 500
        )
          return false
        if (++stage === 2) a.push(storeAt(1))
        b.spent -= r.delta
        break
      case 0:
      case 4:
        if (r.q <= 0 || r.q > 999 || -r.delta !== r.q * g[2]) return false
        b.spent -= r.delta
        break
      case 5:
      case 6:
        if (
          r.q ||
          r.delta ||
          r.request < 1 ||
          r.request > (r.t === 5 ? 999 : 3)
        )
          return false
        if (r.t === 5 && r.request * g[2] <= b.cash) return false
        break
      default:
        return false
    }
    b.cash += r.delta
    if (r.p >= 0) b.stock[r.p] += r.q
    if (b.cash < 0 || b.stock[r.p] < 0) return false
  }
  return (
    i === s.seq &&
    s.stage === stage &&
    a.length === s.shops.length &&
    a.every((b, j) =>
      ['id', 'rev', 'spent', 'out', 'sales', 'cash', 'stock'].every(
        (k) => JSON.stringify(b[k]) === JSON.stringify(s.shops[j][k]),
      ),
    )
  )
}
if (typeof module !== 'undefined')
  module.exports = {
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
  }
