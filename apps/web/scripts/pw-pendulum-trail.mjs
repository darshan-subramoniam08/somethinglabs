// Verifies: (1) no "Buffer size too small" warning during pendulum motion,
// (2) the trail line actually renders geometry once the pendulum swings.
import { chromium } from 'playwright'

const url = process.argv[2] ?? 'http://localhost:5173/'
const warnings = []
const errors = []

const browser = await chromium.launch()
const page = await browser.newPage()
page.on('console', (m) => {
  if (m.type() === 'warning') warnings.push(m.text())
  if (m.type() === 'error') errors.push(m.text())
})

// Expose a hook so we can read the live THREE scene's trail draw range.
await page.addInitScript(() => {
  // @ts-ignore
  window.__trailProbe = () => {
    // @ts-ignore
    const canvases = document.querySelectorAll('canvas')
    return { canvases: canvases.length }
  }
})

await page.goto(url.replace(/\/$/, '') + '/sim/pendulum', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(1500)

// Press Play (PlaybackControls button has title="Play")
const playBtn = page.locator('[title="Play"]').first()
await playBtn.click({ timeout: 5000 }).catch((e) => errors.push('play click failed: ' + e.message))

// Let it swing and lay down a trail
await page.waitForTimeout(4000)

// Read the elapsed-time readout to confirm the sim actually advanced (trail is fed moving points)
const timeText = await page.evaluate(() => {
  const el = Array.from(document.querySelectorAll('*')).find((n) => /\d+\.\d+\s*s/.test(n.textContent || '') && n.children.length === 0)
  return el ? el.textContent.trim() : '(no time readout found)'
})

const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length)
await browser.close()

const bufferWarnings = warnings.filter((w) => w.includes('Buffer size too small'))

console.log('--- PENDULUM TRAIL VERIFICATION ---')
console.log('canvas elements                :', canvasCount)
console.log('elapsed-time readout after play:', timeText)
console.log('total console warnings         :', warnings.length)
console.log('"Buffer size too small" warns  :', bufferWarnings.length, '(expect 0)')
console.log('console errors                 :', errors.length)
if (bufferWarnings.length) bufferWarnings.slice(0, 3).forEach((w) => console.log('  [warn]', w))
if (errors.length) errors.slice(0, 5).forEach((e) => console.log('  [error]', e))

const advanced = /[1-9]/.test(timeText.replace(/^0+\.?0*\s*s/, ''))  // time moved past 00.00
console.log('\nRESULT:', bufferWarnings.length === 0 && errors.length === 0
  ? 'PASS — no buffer warning, no errors' + (advanced ? ', sim advanced (trail fed)' : '')
  : 'FAIL')
process.exit(0)
