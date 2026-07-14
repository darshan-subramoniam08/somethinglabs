import { chromium } from 'playwright'
const base = process.argv[2] ?? 'http://localhost:5173'
const ROUTES = ['/', '/review', '/frq', '/progress', '/practice?sim=pendulum', '/practice?unit=physics-unit-7']
const browser = await chromium.launch()
let bad = 0
for (const r of ROUTES) {
  const page = await browser.newPage()
  const errs = [], perrs = []
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  page.on('pageerror', (e) => perrs.push(e.message))
  await page.goto(base.replace(/\/$/, '') + r, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(2500)
  const text = await page.evaluate(() => document.body.innerText.length)
  const ok = perrs.length === 0 && text > 30
  if (!ok) bad++
  console.log((ok ? 'OK  ' : 'FAIL') + '  ' + r.padEnd(34) + ' textLen=' + String(text).padEnd(6) + ' consoleErr=' + errs.length + ' pageErr=' + perrs.length)
  perrs.forEach((e) => console.log('      [pageerror]', e))
  await page.close()
}
await browser.close()
console.log('\n' + (bad === 0 ? 'ALL ROUTES RENDER' : bad + ' ROUTE(S) FAILED'))
process.exit(0)
