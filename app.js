const $ = (q) => document.querySelector(q),
  dialog = $('dialog')
let s,
  db,
  branch = 0,
  tab = 0,
  page = 0,
  busy = false,
  timer,
  period = 0
const B = () => s.shops[branch],
  money = (n) => n.toLocaleString('ru') + ' ₽'
const icon = (k) =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[
    k
  ]
    .map(
      ([tag, a]) =>
        `<${tag} ${Object.entries(a)
          .map(([k, v]) => k + '="' + v + '"')
          .join(' ')}/>`,
    )
    .join('')}</svg>`
const btn = (a, label, c = '', i = '', disabled = false) =>
  `<button type="button" class="${c}" data-act="${a}" ${disabled ? 'disabled' : ''}>${i ? icon(i) : ''}${label}</button>`
const tabs = ['Обзор', 'Товары', 'Операции', 'Аналитика']
function toast(msg) {
  clearTimeout(timer)
  $('#toast').textContent = msg
  timer = setTimeout(() => ($('#toast').textContent = ''), 4700)
}
function metrics(b) {
  return `<section class="metrics">${['Касса', 'Выручка', 'Расходы', 'Личные деньги'].map((m, i) => `<div class="card stat"><span class="tile c${i}">${icon(['Wallet', 'TrendingUp', 'TrendingDown', 'PiggyBank'][i])}</span><div><small>${m}</small><strong>${money([b.cash, b.rev, b.spent, b.out][i])}</strong></div>${i === 0 ? btn('out', 'Забрать', 'mini') : ''}</div>`).join('')}</section>`
}
function render() {
  const b = B(),
    i = s.stage
  $('header').innerHTML =
    `<div class="wrap"><b class="brand"><span>${icon('Store')}</span>Своя лавка</b><nav>${tabs.map((t, j) => btn('tab' + j, t, j === tab ? 'active' : '', ['LayoutGrid', 'Package', 'ScrollText', 'ChartNoAxesCombined'][j])).join('')}</nav><div class="row"><b class="day">${icon('Sun')} День ${s.day}</b>${btn('settings', '<span class="sr">Настройки</span>', 'square', 'Settings')}</div></div>`
  $('main').innerHTML =
    `<div class="between heading"><div class="row"><h1>${tab ? tabs[tab] : ['Мой ларёк', 'Мой магазин', 'Моя сеть'][i]}</h1>${i === 2 ? `<select aria-label="Точка" id="branch">${s.shops.map((o) => `<option value="${o.id}" ${o === b ? 'selected' : ''}>${o.name}</option>`).join('')}</select>` : !tab ? '<b class="badge">● Открыто</b>' : ''}</div>${btn('sim', 'Симуляция', 'white', 'FastForward')}</div>
 ${metrics(b)}${tab === 0 ? home(b) : tab === 3 ? report(b) : list(b)}`
  if (tab === 1 || tab === 2) table()
}
function buyer(b) {
  const { guest: i, p, q } = b,
    ok = b.stock[p] >= q
  return `<section class="card buyer">
 <div class="row"><div class="avatar">${portrait(i)}</div><div><small>Покупатель</small><h2>${names[i]}</h2></div>${btn('skip', 'Пропустить', 'link', 'SkipForward')}</div>
 <div class="order row"><div class="pic">${product(p)}</div><div><b>${goods[p][0]}</b><small>${q} шт. × ${money(goods[p][3])}</small></div><b class="push">${money(q * goods[p][3])}</b></div>
 <div class="between"><small>На складе</small><b class="${ok ? '' : 'bad'}">${b.stock[p]} шт.</b></div>
 ${ok ? btn('sell', 'Продать за ' + money(q * goods[p][3]), 'yellow big', 'ShoppingBasket') : btn('buy' + p, 'Не хватает · заказать', 'yellow big', 'Truck')}</section>`
}
function growth() {
  const b = s.shops[0],
    i = s.stage
  if (i === 2)
    return `<section class="card growth"><h2>Торговая сеть</h2><p>Две точки · 100 клиентов за день</p>${s.shops.map((o) => `<p class="between">${o.name}<b>${money(o.cash)}</b></p>`).join('')}<hr>Личные деньги по сети <b>${money(s.shops[0].out + s.shops[1].out)}</b><p></p>Общая касса <b>${money(s.shops[0].cash + s.shops[1].cash)}</b></section>`
  const ready = b.sales >= goals[i] && b.cash >= costs[i] + 500
  return `<section class="card growth"><div class="row">${icon('Rocket')}<h2>Развитие</h2><b class="mini push">Этап ${i + 1} / 3</b></div>
 <h3>${stages[i]} → ${i ? 'Торговая сеть' : 'Магазин'}</h3>
 <div class="between">Продажи <b>${b.sales} / ${goals[i]}</b></div><progress value="${b.sales}" max="${goals[i]}"></progress>
 <p>${i ? 'Вторая точка с товаром и кассой 2 500 ₽. До 100 клиентов в день на сеть.' : 'Откроются бананы и кофе. Поток вырастет с 25 до 50 клиентов в день.'}</p>
 ${btn('expand', 'Расширить за ' + money(costs[i]), 'white big', 'ArrowUpRight', !ready)}<small>После оплаты в кассе должно остаться 500 ₽.</small></section>`
}
function latest() {
  const rows = []
  for (let i = s.log.length - 1; i >= 0 && rows.length < 5; i--)
    if (s.log[i].b === branch) rows.push(s.log[i])
  return rows
}
function home(b) {
  return `<div class="grid"><section class="card world">${scene(s.stage, b.guest)}</section>${buyer(b)}
 <section class="card warehouse"><div class="between"><h2>Склад</h2><div class="row">${btn('auto', 'Автозаказ' + (b.rule.on ? ' ✓' : ''), b.rule.on ? 'green' : 'white', 'Zap')}${btn('buy0', 'Закупить', 'yellow', 'Truck')}</div></div>
 <div class="products">${b.stock
   .slice(0, count(s))
   .map((n, j) =>
     btn(
       'buy' + j,
       product(j) +
         goods[j][0] +
         `<b class="${n <= b.rule.min ? 'bad' : ''}">${n} шт.</b>`,
       'item',
     ),
   )
   .join('')}</div>
 ${btn('tab1', 'Все товары ' + icon('ArrowRight'), 'link')}</section>${growth()}</div>
 <section class="card pad"><div class="between"><h2>Последние операции</h2>${btn('tab2', 'Весь журнал', 'link')}</div>${journal(latest())}</section>`
}
const options = (a) =>
  a.map((v, i) => `<option value="${i}">${v}</option>`).join('')
function list(b) {
  const stock = tab === 1
  return `<section class="card pad"><div class="tools"><input type="search" id="search" placeholder="${stock ? 'Поиск товара' : 'Товар, тип или №'}"><select aria-label="Фильтр" id="filter"><option value="">${stock ? 'Все категории' : 'Все операции'}</option>${options(stock ? categories : types)}</select>${stock ? btn('auto', 'Автозаказ', 'white', 'Zap') + btn('buy0', 'Закупить', 'yellow', 'Truck') : '<input placeholder="День" type="number" min="1" id="date">' + btn('audit', 'Сверить', 'yellow', 'ClipboardCheck')}</div><div id="results"></div></section>`
}
const categories = [...new Set(goods.map((g) => g[1]))]
const rowsHtml = (head, body) =>
  body
    ? `<div class="scroll"><table><thead><tr>${head
        .split('|')
        .map((v) => '<th>' + v + '</th>')
        .join('')}</tr></thead><tbody>${body}</tbody></table></div>`
    : '<p>Записей пока нет. Проведите операцию или измените фильтр.</p>'
function journal(rows) {
  return rowsHtml(
    '№|День|Точка|Операция|Товар|Кол-во|Остаток|Сумма|Касса, ₽',
    rows
      .map(
        (r) =>
          `<tr><td>${r.id}</td><td>${r.day}</td><td>${s.shops[r.b].name}</td><td>${types[r.t]}</td><td>${goods[r.p]?.[0] || '—'}</td><td>${r.request ? 'запрос ' + r.request : r.q || '—'}</td><td>${r.p < 0 ? '—' : r.stock + ' → ' + (r.stock + r.q)}</td><td class="${r.delta > 0 ? 'good' : 'bad'}">${money(r.delta)}</td><td>${r.before} → ${r.before + r.delta}</td></tr>`,
      )
      .join(''),
  )
}
function table() {
  const b = B(),
    f = $('#filter').value,
    q = $('#search').value.trim().toLowerCase(),
    d = Number($('#date')?.value)
  if (tab === 1) {
    $('#results').innerHTML = rowsHtml(
      'Товар|Категория|Закупка|Продажа|Запас|',
      goods
        .slice(0, count(s))
        .map(([n, c, a, v], j) =>
          n.toLowerCase().includes(q) && (!f || categories[f] === c)
            ? `<tr><td><div class="row">${product(j)} ${n}</div></td><td>${c}</td><td>${money(a)}</td><td>${money(v)}</td><td>${b.stock[j]} шт.</td><td>${btn('buy' + j, 'Заказать', 'mini')}</td></tr>`
            : '',
        )
        .join(''),
    )
    return
  }
  const rows = s.log
    .filter(
      (r) =>
        r.b === branch &&
        (!f || r.t == f) &&
        (!d || r.day === d) &&
        (!q ||
          r.id == q ||
          (types[r.t] + ' ' + (goods[r.p]?.[0] || ''))
            .toLowerCase()
            .includes(q)),
    )
    .reverse()
  const total = rows.reduce((v, r) => v + r.delta, 0)
  $('#results').innerHTML =
    `<div class="between pages"><b>Записей: ${rows.length} · Изменение кассы: ${money(total)}</b><div class="row">${btn('prev', '←', 'mini', '', !page)} ${page + 1} / ${Math.max(1, Math.ceil(rows.length / 30))} ${btn('next', '→', 'mini', '', (page + 1) * 30 >= rows.length)}</div></div>` +
    journal(rows.slice(page * 30, page * 30 + 30))
}
function report(b) {
  const from = period ? Math.max(1, s.day - period + 1) : 1
  let rev = 0,
    expense = 0,
    out = 0,
    miss = 0
  for (const r of s.log)
    if (r.b === branch && r.day >= from) {
      if (r.t === 1) rev += r.delta
      else if (r.t === 2) out -= r.delta
      else if (r.t === 6) miss++
      else expense -= r.delta
    }
  const w = b.sold.slice(0, count(s)).map(weight),
    sum = w.reduce((x, y) => x + y)
  return `<div class="grid"><section class="card pad"><div class="between"><h2>Спрос</h2>${btn('learn', 'Сбросить', 'mini', 'RotateCcw')}</div>
 <p>Каждая проданная штука добавляет 1 к весу товара, от 10 до 40. Чем выше вес, тем чаще его спросят. Учитываются последние 40 продаж этой точки после сброса.</p>
 ${rowsHtml('Товар|Продано|Вес|Шанс', w.map((n, j) => `<tr><td><div class="row">${product(j)}${goods[j][0]}</div></td><td>${b.sold[j]}</td><td>${n}</td><td><progress max="60" value="${(100 * n) / sum}"></progress> ${((100 * n) / sum).toFixed(1)}%</td></tr>`).join(''))}</section>
 <section class="card pad"><h2>Денежный результат</h2><p>Карточки сверху — за всё время по выбранной точке. Ниже — дни ${from}–${s.day}.</p>
 <select id="period" aria-label="Период">${[0, 1, 7, 30].map((n, i) => `<option value="${n}" ${period === n ? 'selected' : ''}>${['Всё время', 'Сегодня', 'Последние 7 дней', 'Последние 30 дней'][i]}</option>`).join('')}</select>
 ${['Выручка', 'Расходы', 'Результат', 'Забрано себе', 'Изменение кассы', 'Пропущено клиентов'].map((m, i) => `<p class="between">${m}<b>${i === 5 ? miss : money([rev, expense, rev - expense, out, rev - expense - out][i])}</b></p>`).join('')}
 <p>Результат = продажи − поставки − расширения. Закупки учитываются сразу. Вывод уменьшает кассу отдельно.</p>${btn('audit', 'Сверить все записи', 'yellow big', 'ClipboardCheck')}</section></div>`
}
const val = (id) => Number($('#' + id).value)
const field = (label, id, n, max = 999, min = 1) =>
  `<label>${label}<input required type="number" id="${id}" min="${min}" max="${max}" value="${n}"></label>`
function modal(title, body, action, fn, reset = false) {
  dialog.innerHTML = `<div class="between"><h2>${title}</h2>${btn('close', '✕', 'mini')}</div><form>${body}<div class="bad" id="error" role="alert"></div>${action ? `<button class="big yellow">${action}</button>` : ''}</form>`
  $('form').onsubmit = (e) => {
    e.preventDefault()
    if (fn) change(fn, reset)
  }
  if (!dialog.open) dialog.showModal()
}
function price() {
  const cost = goods[val('prod')][2] * val('amount')
  $('#quote').textContent =
    `Итого ${money(cost)} · В кассе ${money(B().cash)}` +
    (cost > B().cash ? ' · Не хватает денег. Вся партия будет отменена.' : '')
}
document.oninput = (e) => {
  if (['search', 'filter', 'date'].includes(e.target.id)) {
    page = 0
    table()
  }
  if (['prod', 'amount'].includes(e.target.id)) price()
}
document.onchange = (e) => {
  if (e.target.id === 'branch') {
    branch = val('branch')
    page = 0
    render()
  }
  if (e.target.id === 'period') {
    period = val('period')
    render()
  }
}
document.onclick = (e) => {
  const a = e.target.closest('button')?.dataset.act
  if (!a || busy) return
  const b = B()
  if (a.startsWith('tab')) {
    tab = +a[3]
    page = 0
    render()
    scrollTo(0, 0)
  }
  if (a === 'close') dialog.close()
  if (a === 'prev' || a === 'next') {
    page += a === 'prev' ? -1 : 1
    table()
  }
  if (a === 'sell' || a === 'skip')
    change(() => {
      const t =
        a === 'skip'
          ? 'Клиент ушёл без покупки'
          : goods[b.p][0] + ' −' + b.q + ' шт. · +' + money(goods[b.p][3] * b.q)
      serve(s, B(), a === 'skip')
      return t
    })
  if (a.startsWith('buy')) {
    modal(
      'Принять поставку',
      `<label>Товар<select id="prod">${options(goods.slice(0, count(s)).map(([t, , p], i) => t + ' · ' + money(p) + ' · остаток ' + b.stock[i]))}</select></label>${field('Количество, шт.', 'amount', 10)}<p id="quote"></p>`,
      'Принять поставку',
      () => {
        buy(s, B(), val('prod'), val('amount'))
        return (
          goods[val('prod')][0] +
          ' +' +
          val('amount') +
          ' шт. · −' +
          money(b.cash - B().cash)
        )
      },
    )
    $('#prod').value = a.slice(3)
    price()
  }
  if (a === 'auto')
    modal(
      'Автозаказ',
      `<label><input id="on" type="checkbox" ${b.rule.on ? 'checked' : ''}> Включить для точки «${b.name}»</label>
 ${field('Остаток не больше, шт.', 'min', b.rule.min, 998, 0)}${field('Размер партии, шт.', 'batch', b.rule.batch)}
 <p>Одна партия при сохранении, в начале каждого дня симуляции и после продажи этого товара, если достигнут порог. При нехватке денег — отказ в журнале без списания.</p>`,
      'Сохранить',
      () => {
        B().rule = {
          on: $('#on').checked,
          min: val('min'),
          batch: val('batch'),
        }
        supply(s, B())
        return B().rule.on ? 'Автозаказ включён' : 'Автозаказ выключен'
      },
    )
  if (a === 'sim')
    modal(
      'Симуляция',
      `<p>Пройдёт ${[25, 50, 100][s.stage]} покупателей за день по всем точкам. Если товара мало, клиент уйдёт. Автозаказ: ${s.shops.map((o) => o.name + ' — ' + (o.rule.on ? 'вкл.' : 'выкл.')).join(', ')}.</p>${field('Дней (1–100)', 'days', 7, 100)}`,
      'Запустить',
      () => {
        const offset = s.seq
        simulate(s, val('days'))
        const rows = s.log.slice(offset)
        return (
          'День ' +
          s.day +
          ' · Продаж: ' +
          rows.filter((r) => r.t === 1).length +
          ' · Пропущено: ' +
          rows.filter((r) => r.t === 6).length
        )
      },
    )
  if (a === 'expand')
    change(() => {
      expand(s)
      return 'Новый этап · ' + stages[s.stage]
    })
  if (a === 'out')
    modal(
      'Забрать себе',
      `<p>Доступно ${money(available(b))}. Лимит — выручка за вычетом расходов и прошлых выводов. В кассе останется минимум 500 ₽.</p>${available(b) ? field('Сумма, ₽', 'sum', Math.min(100, available(b)), available(b)) : ''}`,
      available(b) ? 'Забрать' : '',
      () => {
        withdraw(s, B(), val('sum'))
        return 'Получено ' + money(val('sum'))
      },
    )
  if (a === 'learn')
    change(() => {
      B().recent = []
      B().sold.fill(0)
      return 'Шансы равны со следующего клиента. Журнал сохранён.'
    })
  if (a === 'audit')
    modal(
      audit(s) ? 'Итоги сходятся' : 'Есть расхождение',
      `<p>Проверено записей: ${s.seq}. Весь журнал, все точки. Сверены остатки, выручка, расходы, вывод и касса.</p>${s.shops.map((o) => `<p>${o.name}<br>${o.id ? 2500 : 5000} + ${o.rev} − ${o.spent} − ${o.out} = ${money(o.cash)}</p>`).join('')}`,
    )
  if (a === 'settings')
    modal(
      'Как играть',
      `<p>Продавайте товары и пополняйте склад. Цена продажи выше закупочной. Для быстрого роста включите автозаказ и запустите симуляцию.</p><p>15 продаж и 2 000 ₽ откроют магазин, 100 продаж и 7 000 ₽ — сеть. Из этих сумм 500 ₽ останутся в кассе.</p><p>Игра сохраняется в этом браузере после каждого действия.</p>${btn('reset', 'Сбросить игру', 'white', 'RotateCcw')}`,
    )
  if (a === 'reset')
    modal(
      'Удалить прогресс?',
      '<p>Все точки, правила и операции будут удалены из этой игры.</p>',
      'Начать заново',
      () => {
        s = start()
        branch = tab = page = period = 0
        return 'Новая игра'
      },
      true,
    )
}
init()
