// Smoke-test the four new simulations: open each, press Play, switch modes,
// screenshot mid-run, and report console errors + whether the scene rendered.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const base = process.argv[2] ?? 'http://localhost:5173'
const outDir = '/tmp/sl-smoke'
mkdirSync(outDir, { recursive: true })

const SIMS = ['projectile-motion', 'pendulum', 'population-dynamics', 'enzyme-kinetics']
const MODES = ['beginner', 'ap', 'engineering']

const browser = await chromium.launch()
const results = []

for (const sim of SIMS) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
  const errors = []
  const pageErrors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => pageErrors.push(e.message))

  await page.goto(`${base}/sim/${sim}`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(1500)

  // Press Play
  let played = false
  try {
    await page.locator('[title="Play"]').first().click({ timeout: 4000 })
    played = true
  } catch (e) { pageErrors.push('play click failed: ' + e.message) }
  await page.waitForTimeout(3500)

  // Cycle through modes if a mode switcher exists (buttons labelled by mode)
  const modeHits = []
  for (const mode of MODES) {
    const label = mode === 'beginner' ? /Beginner/i : mode === 'ap' ? /^AP/i : /Engineering/i
    const btn = page.getByRole('button', { name: label }).first()
    if (await btn.count().catch(() => 0)) {
      await btn.click({ timeout: 2000 }).catch(() => {})
      modeHits.push(mode)
      await page.waitForTimeout(1200)
    }
  }

  // Metrics: canvas present, elapsed time advanced, chart svgs present
  const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length)
  const svgCount = await page.evaluate(() => document.querySelectorAll('svg.recharts-surface').length)
  const timeText = await page.evaluate(() => {
    const el = Array.from(document.querySelectorAll('span')).find((n) => /^\d+\.\d+\s*s$/.test((n.textContent || '').trim()))
    return el ? el.textContent.trim() : '(none)'
  })

  await page.screenshot({ path: `${outDir}/${sim}.png` })
  await page.close()

  const advanced = /[1-9]/.test(timeText)
  results.push({ sim, played, canvasCount, svgCount, timeText, advanced, errors: errors.length, pageErrors: pageErrors.length, pageErrorMsgs: pageErrors })
}

await browser.close()

console.log('sim'.padEnd(20), 'play canvas charts  time     adv  err  pageErr')
for (const r of results) {
  console.log(
    r.sim.padEnd(20),
    String(r.played).padEnd(5),
    String(r.canvasCount).padEnd(6),
    String(r.svgCount).padEnd(6),
    r.timeText.padEnd(8),
    String(r.advanced).padEnd(4),
    String(r.errors).padEnd(4),
    String(r.pageErrors),
  )
  if (r.pageErrorMsgs.length) r.pageErrorMsgs.forEach((m) => console.log('    [pageerror]', m))
}
const allGood = results.every((r) => r.played && r.canvasCount > 0 && r.pageErrors === 0 && r.errors === 0)
console.log('\nVERDICT:', allGood ? 'ALL FOUR RENDER & RUN CLEAN' : 'ISSUES FOUND (see above)')
console.log('screenshots in', outDir)
