import {
  type GeneticsParams,
  type GeneticsState,
  type HWState,
  type Genotype,
  GENETICS_DOT_COUNT,
  HW_GEN_INTERVAL,
  HW_MAX_GEN,
  HW_HISTORY_MAX,
} from './GeneticsTypes'
import { computePunnett } from './punnett'

function gaussianRandom(): number {
  const u = Math.random() + 1e-12
  const v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

// Genetics engine: deterministic Punnett-square combinatorics plus a stochastic
// Hardy-Weinberg population simulation with selection, mutation, migration, and
// finite-population genetic drift.
export class GeneticsEngine {
  private params: GeneticsParams
  state: GeneticsState
  private genAccum = 0

  constructor(params: GeneticsParams) {
    this.params = { ...params }
    this.state = {
      punnett: computePunnett(params.parent1, params.parent2),
      hw: this.freshHW(params.initialP),
    }
  }

  private freshHW(p: number): HWState {
    const q = 1 - p
    const s: HWState = {
      p, q, generation: 0,
      freqAA: p * p, freqAa: 2 * p * q, freqaa: q * q,
      atEquilibrium: true,
      dots: [],
      history: [{ gen: 0, p, q, freqAA: p * p, freqAa: 2 * p * q, freqaa: q * q }],
    }
    s.dots = this.sampleDots(s.freqAA, s.freqAa)
    return s
  }

  private sampleDots(freqAA: number, freqAa: number): Genotype[] {
    const dots: Genotype[] = []
    for (let i = 0; i < GENETICS_DOT_COUNT; i++) {
      const r = Math.random()
      dots.push(r < freqAA ? 'AA' : r < freqAA + freqAa ? 'Aa' : 'aa')
    }
    return dots
  }

  // Advance the HW population by one generation.
  private stepGeneration(): void {
    const { fitnessAA, fitnessAa, fitnessaa, mutationRate: mu, migrationRate: mig, populationSize: N } = this.params
    const hw = this.state.hw
    const p = hw.p
    const q = 1 - p

    // Selection: weight genotype frequencies by fitness, renormalize, recompute allele freq
    const wbar = p * p * fitnessAA + 2 * p * q * fitnessAa + q * q * fitnessaa
    let pNext = p
    if (wbar > 1e-12) {
      const aa = (p * p * fitnessAA) / wbar          // AA freq after selection
      const ab = (2 * p * q * fitnessAa) / wbar       // Aa freq after selection
      pNext = aa + ab / 2                             // freq of A = AA + ½·Aa
    }

    // Mutation: A → a at rate mu
    pNext = pNext * (1 - mu)

    // Migration: fraction `mig` replaced by a source population with p_source = 0.5
    pNext = (1 - mig) * pNext + mig * 0.5

    // Genetic drift: sampling error in a finite population (normal approximation of
    // binomial sampling of 2N alleles) — larger for small N, negligible for large N.
    if (N > 0 && N < 100000) {
      const std = Math.sqrt(Math.max(0, pNext * (1 - pNext)) / (2 * N))
      pNext += gaussianRandom() * std
    }
    pNext = clamp01(pNext)

    const qNext = 1 - pNext
    hw.p = pNext
    hw.q = qNext
    hw.generation += 1
    hw.freqAA = pNext * pNext
    hw.freqAa = 2 * pNext * qNext
    hw.freqaa = qNext * qNext
    // "At HW equilibrium" only when no evolutionary force is acting
    hw.atEquilibrium =
      fitnessAA === 1 && fitnessAa === 1 && fitnessaa === 1 && mu === 0 && mig === 0 && N >= 100000
    hw.dots = this.sampleDots(hw.freqAA, hw.freqAa)
    hw.history.push({ gen: hw.generation, p: pNext, q: qNext, freqAA: hw.freqAA, freqAa: hw.freqAa, freqaa: hw.freqaa })
    if (hw.history.length > HW_HISTORY_MAX) hw.history.shift()
  }

  // Called each frame while playing (only meaningful in hardyweinberg sub-mode).
  step(dt: number): void {
    if (this.params.subMode !== 'hardyweinberg') return
    if (this.state.hw.generation >= HW_MAX_GEN) return
    this.genAccum += dt
    while (this.genAccum >= HW_GEN_INTERVAL) {
      this.genAccum -= HW_GEN_INTERVAL
      this.stepGeneration()
    }
  }

  updateParams(params: GeneticsParams): void {
    const prev = this.params
    this.params = { ...params }
    // Recompute Punnett whenever the cross changes
    if (params.parent1 !== prev.parent1 || params.parent2 !== prev.parent2) {
      this.state.punnett = computePunnett(params.parent1, params.parent2)
    }
    // Reset the HW run when its starting condition changes
    if (params.initialP !== prev.initialP || params.subMode !== prev.subMode) {
      this.state.hw = this.freshHW(params.initialP)
      this.genAccum = 0
    }
  }

  resetHW(): void {
    this.state.hw = this.freshHW(this.params.initialP)
    this.genAccum = 0
  }

  reset(params: GeneticsParams): void {
    this.params = { ...params }
    this.state = {
      punnett: computePunnett(params.parent1, params.parent2),
      hw: this.freshHW(params.initialP),
    }
    this.genAccum = 0
  }
}
