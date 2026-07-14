import { mean, stdDev, linearRegression, rmse } from '../src/shared/dataAnalysis/stats.ts'
import { PHYSICS_DATASETS } from '../src/content/research/physics-datasets.ts'
import { BIOLOGY_DATASETS } from '../src/content/research/biology-datasets.ts'

// Independent (hand) reimplementation to cross-check the library.
function checkLinReg(x: number[], y: number[]) {
  const n = x.length, mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n
  let sxy = 0, sxx = 0
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2 }
  const slope = sxy / sxx, intercept = my - slope * mx
  let ssRes = 0, ssTot = 0
  for (let i = 0; i < n; i++) { const p = slope * x[i] + intercept; ssRes += (y[i] - p) ** 2; ssTot += (y[i] - my) ** 2 }
  return { slope, intercept, rSquared: 1 - ssRes / ssTot }
}

const G = 9.81
const pend = PHYSICS_DATASETS[0]
const L = pend.dataPoints.map((r) => r.length), T = pend.dataPoints.map((r) => r.period)
console.log('=== PENDULUM (period vs length) ===')
console.log('mean L:', mean(L).toFixed(4), '| mean T:', mean(T).toFixed(4))
console.log('stdDev L:', stdDev(L).toFixed(4), '| stdDev T:', stdDev(T).toFixed(4))
const pr = linearRegression(L, T), pc = checkLinReg(L, T)
console.log('linReg  slope:', pr.slope.toFixed(4), 'intercept:', pr.intercept.toFixed(4), 'R2:', pr.rSquared.toFixed(4))
console.log('hand    slope:', pc.slope.toFixed(4), 'intercept:', pc.intercept.toFixed(4), 'R2:', pc.rSquared.toFixed(4))
console.log('lib==hand:', Math.abs(pr.slope - pc.slope) < 1e-9 && Math.abs(pr.rSquared - pc.rSquared) < 1e-9)
const pModel = L.map((l) => 2 * Math.PI * Math.sqrt(l / G))
console.log('model RMSE (T=2π√(L/g), g=9.81):', rmse(pModel, T).toFixed(4), 's  (expect small ~0.01-0.02)')

console.log('\n=== ENZYME (rate vs [S]) ===')
const enz = BIOLOGY_DATASETS[0]
const S = enz.dataPoints.map((r) => r.substrate), V = enz.dataPoints.map((r) => r.rate)
console.log('mean S:', mean(S).toFixed(4), '| mean rate:', mean(V).toFixed(4))
console.log('stdDev S:', stdDev(S).toFixed(4), '| stdDev rate:', stdDev(V).toFixed(4))
const er = linearRegression(S, V)
console.log('linReg  slope:', er.slope.toFixed(4), 'R2:', er.rSquared.toFixed(4), '(low R2 expected — MM is hyperbolic, not linear)')
const Vmax = 1.0, Km = 2.0
const vModel = S.map((s) => (Vmax * s) / (Km + s))
console.log('model RMSE (MM Vmax=1.0 Km=2.0):', rmse(vModel, V).toFixed(4), 'mM/s  (expect small ~0.01-0.02)')

// Sanity: R² in [0,1], stdDev >= 0
const ok = pr.rSquared >= 0 && pr.rSquared <= 1 && er.rSquared >= 0 && er.rSquared <= 1
console.log('\nRESULT:', ok ? 'STATS SANE' : 'STATS OUT OF RANGE')
process.exit(ok ? 0 : 1)
