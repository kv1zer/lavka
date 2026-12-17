const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'msedge',
  })
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      reducedMotion: 'reduce',
    })
    const p = await context.newPage()
    const errors = []
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.stack)
    })
    p.on('requestfailed', (r) => errors.push(r.url()))
    p.setDefaultTimeout(4500)
    await p.goto(
      process.env.URL ||
        require('url').pathToFileURL(__dirname + '/index.html').href,
    )
    const shot = async (n) => {
      await p.evaluate(() => document.fonts.ready)
      await p.screenshot({ path: 'shots/' + n + '.png', fullPage: true })
    }
    const click = (a) =>
      p
        .locator('[data-act="' + a + '"]')
        .first()
        .click()
    const submit = async () => {
      await p.locator('form .yellow').click()
      await p.waitForSelector('dialog', { state: 'hidden', timeout: 30000 })
    }
    const wait = async (n) => p.waitForFunction((n) => s.seq >= n, n)
    await p.waitForSelector('.buyer')
    await shot('overview')
    for (const width of [320, 390, 768, 980, 1100, 1440]) {
      await p.setViewportSize({ width, height: 900 })
      if (width === 390) await shot('phone')
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        'overflow ' + width,
      )
    }
    const stale = await p.context().newPage()
    await stale.goto(p.url())
    await stale.waitForSelector('.buyer')
    await click('buy0')
    await p.fill('#amount', '999')
    await p.press('#amount', 'Enter')
    await p.waitForSelector('#error:not(:empty)')
    await p.fill('#amount', '1')
    await submit()
    await click('sell')
    await wait(2)
    await stale.locator('[data-act="sell"]').click()
    await stale.getByText(/другой вкладке/).waitFor()
    assert.equal(await stale.evaluate(() => s.seq), 0)
    await stale.close()
    assert.deepEqual(
      await p.evaluate(() => [B().cash, B().stock[0], B().sold[0]]),
      [5115, 17, 2],
    )
    await click('out')
    await submit()
    await click('auto')
    await p.check('#on')
    await submit()
    await p.reload()
    await p.waitForSelector('.buyer')
    assert(
      await p.evaluate(
        () => B().out === 100 && B().rule.on && B().sold[0] === 2,
      ),
    )
    await click('tab3')
    await p.selectOption('#period','1')
    assert.match(await p.locator('.grid .pad').last().innerText(),/115/)
    await click('learn')
    await p.waitForFunction(() => B().sold[0] === 0)
    await click('tab0')
    const sim = async (days) => {
      await click('sim')
      await p.fill('#days', String(days))
      await submit()
    }
    await sim(7)
    await click('expand')
    await p.waitForFunction(() => s.stage === 1)
    await sim(4)
    await click('expand')
    await p.waitForFunction(() => s.stage === 2)
    await p.selectOption('#branch', '1')
    await click('auto')
    await p.check('#on')
    await submit()
    await sim(100)
    await p.reload()
    await p.waitForSelector('.buyer')
    console.log(
      await p.evaluate(() => [
        s.day,
        s.seq,
        audit(s),
        s.shops.map((b) => b.cash),
      ]),
    )
    assert(await p.evaluate(() => s.seq >= 10000 && audit(s)))
    await shot('network')
    await click('tab2')
    await shot('journal')
    await p.fill('#date', '111')
    await p.waitForSelector('tbody tr')
    assert.equal(await p.locator('tbody tr:first-child td:nth-child(2)').textContent(),'111')
    await p.fill('#date','')
    await p.fill('#search', 'молоко')
    await p.selectOption('#filter', '4')
    await p.waitForSelector('tbody tr')
    await click('next')
    await click('audit')
    await p.getByText('Итоги сходятся').waitFor()
    await click('close')
    await click('tab1')
    await shot('goods')
    await p.fill('#search', 'сыр')
    assert.equal(await p.locator('tbody tr').count(), 1)
    await click('tab3')
    await shot('report')
    await p.setViewportSize({ width: 360, height: 800 })
    for (const a of ['tab3', 'tab2', 'tab1', 'tab0']) {
      await click(a)
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        a,
      )
    }
    await click('settings')
    await click('reset')
    await submit()
    await p.reload()
    await p.waitForSelector('.buyer')
    assert(await p.evaluate(() => s.seq === 0 && s.stage === 0))
    assert.deepEqual(errors, [])
    console.log('OK')
  } finally {
    await browser.close()
  }
})()

