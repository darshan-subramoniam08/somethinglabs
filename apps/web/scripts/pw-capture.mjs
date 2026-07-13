// Drives a headless browser against a running dev server, capturing all console
// output, uncaught page errors, and (optionally) simulating a blocked Supabase.
// Usage: node scripts/pw-capture.mjs <url> <durationMs> <blockSupabase:true|false>
import { chromium } from 'playwright'

const url = process.argv[2] ?? 'http://localhost:5173/'
const durationMs = parseInt(process.argv[3] ?? '6000', 10)
const blockSupabase = process.argv[4] === 'true'

const consoleMsgs = []
const pageErrors = []
const supabaseAborted = []

const browser = await chromium.launch()
const page = await browser.newPage()

// Definitively track unhandled rejections + global errors from inside the page.
await page.addInitScript(() => {
  // @ts-ignore
  window.__unhandledRejections = []
  // @ts-ignore
  window.__globalErrors = []
  window.addEventListener('unhandledrejection', (e) => {
    // @ts-ignore
    window.__unhandledRejections.push(String(e.reason && (e.reason.message || e.reason)))
  })
  window.addEventListener('error', (e) => {
    // @ts-ignore
    window.__globalErrors.push(String(e.message))
  })
})

if (blockSupabase) {
  await page.route('**/*.supabase.co/**', (route) => {
    supabaseAborted.push(route.request().url())
    return route.abort()
  })
}

page.on('console', (msg) => {
  consoleMsgs.push({ type: msg.type(), text: msg.text() })
})
page.on('pageerror', (err) => {
  pageErrors.push(err.message)
})

// 1) homepage
await page.goto(url, { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(2500)

// 2) navigate into a simulation (Pendulum) and use it briefly
try {
  await page.goto(url.replace(/\/$/, '') + '/sim/pendulum', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(Math.max(2500, durationMs - 2500))
} catch (e) {
  pageErrors.push('navigation error: ' + e.message)
}

// Read in-page unhandled-rejection / global-error tallies before closing.
const inPage = await page.evaluate(() => ({
  // @ts-ignore
  unhandledRejections: window.__unhandledRejections || [],
  // @ts-ignore
  globalErrors: window.__globalErrors || [],
}))

// Confirm the app actually rendered content (no blank/infinite-loading screen).
const bodyText = await page.evaluate(() => document.body.innerText.length)
const canvasCount = await page.evaluate(() => document.querySelectorAll('canvas').length)

await browser.close()

// ── report ──
console.log('--- IN-PAGE HANDLER TALLIES ---')
console.log('window unhandledrejection events:', inPage.unhandledRejections.length)
console.log('window.onerror events           :', inPage.globalErrors.length)
if (inPage.unhandledRejections.length) inPage.unhandledRejections.forEach((r) => console.log('  [unhandledrejection]', r))
if (inPage.globalErrors.length) inPage.globalErrors.forEach((r) => console.log('  [window.onerror]', r))
console.log('rendered body text length:', bodyText, '| canvas elements:', canvasCount)

const errors = consoleMsgs.filter((m) => m.type === 'error')
const warnings = consoleMsgs.filter((m) => m.type === 'warning')

console.log('--- CONSOLE SUMMARY ---')
console.log('total console msgs :', consoleMsgs.length)
console.log('console errors     :', errors.length)
console.log('console warnings   :', warnings.length)
console.log('uncaught pageerrors:', pageErrors.length)
if (blockSupabase) console.log('supabase requests aborted:', supabaseAborted.length)

if (errors.length) {
  console.log('\n--- CONSOLE ERRORS (verbatim) ---')
  errors.forEach((e) => console.log('  [error]', e.text))
}
if (pageErrors.length) {
  console.log('\n--- UNCAUGHT PAGE ERRORS (verbatim) ---')
  pageErrors.forEach((e) => console.log('  [pageerror]', e))
}
// Show a few warnings for context (Supabase graceful-degradation warnings are expected/allowed)
if (warnings.length) {
  console.log('\n--- WARNINGS (first 8, allowed) ---')
  warnings.slice(0, 8).forEach((w) => console.log('  [warn]', w.text))
}

const clean = errors.length === 0 && pageErrors.length === 0
console.log('\nRESULT:', clean ? 'CLEAN (0 errors, 0 uncaught)' : 'DIRTY (see above)')
process.exit(0)
