import {
  type EnzymeParams,
  type EnzymeState,
  ENZYME_TIME_STEP,
  ENZYME_HISTORY_MAX,
  apparentConstants,
  michaelisMenten,
} from './EnzymeTypes'

// Michaelis-Menten enzyme kinetics engine.
//   v = Vmax·[S] / (Km + [S]),  Vmax = kcat·[E]_total
//   d[S]/dt = −v,  d[P]/dt = +v   (forward Euler; smooth, non-stiff)
// Competitive inhibition raises apparent Km; noncompetitive lowers apparent Vmax.
export class EnzymeEngine {
  private params: EnzymeParams
  state: EnzymeState

  private sampleAccum = 0

  constructor(params: EnzymeParams) {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
  }

  private buildInitialState(params: EnzymeParams): EnzymeState {
    const { vmax, km } = apparentConstants(params)
    const s = params.substrateConc
    const rate = michaelisMenten(s, vmax, km)
    return {
      substrateConc: s,
      productConc:   0,
      enzymeConc:    params.enzymeConc,
      complexConc:   params.enzymeConc * (s / (km + s)),
      reactionRate:  rate,
      time:          0,
      vmax,
      km,
      history: [{ t: 0, substrate: s, product: 0, rate: parseFloat(rate.toFixed(4)) }],
    }
  }

  step(): void {
    const dt = ENZYME_TIME_STEP
    const { vmax, km } = apparentConstants(this.params)
    const s = this.state.substrateConc
    const v = michaelisMenten(s, vmax, km)

    // Forward Euler substrate depletion / product formation
    const dS = Math.min(v * dt, s)   // never drive [S] negative
    this.state.substrateConc = s - dS
    this.state.productConc   += dS
    this.state.reactionRate  = v
    this.state.vmax          = vmax
    this.state.km            = km
    this.state.complexConc   = this.params.enzymeConc * (this.state.substrateConc / (km + this.state.substrateConc))
    this.state.time         += dt

    this.sampleAccum += dt
    if (this.sampleAccum >= 0.1) {
      this.sampleAccum = 0
      this.state.history.push({
        t:         parseFloat(this.state.time.toFixed(2)),
        substrate: parseFloat(this.state.substrateConc.toFixed(4)),
        product:   parseFloat(this.state.productConc.toFixed(4)),
        rate:      parseFloat(v.toFixed(4)),
      })
      if (this.state.history.length > ENZYME_HISTORY_MAX) this.state.history.shift()
    }
  }

  // Fraction of enzyme active sites currently occupied — drives the saturation visual.
  saturation(): number {
    const { km } = apparentConstants(this.params)
    const s = this.state.substrateConc
    return s / (km + s)
  }

  updateParams(params: EnzymeParams): void {
    const prevS = this.state.substrateConc
    const prevP = this.state.productConc
    this.params = { ...params }
    const { vmax, km } = apparentConstants(params)
    this.state.enzymeConc = params.enzymeConc
    this.state.vmax = vmax
    this.state.km = km
    // Keep the in-progress reaction going; only re-derive rate & complex.
    this.state.reactionRate = michaelisMenten(prevS, vmax, km)
    this.state.complexConc = params.enzymeConc * (prevS / (km + prevS))
    void prevP
  }

  reset(params: EnzymeParams): void {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
    this.sampleAccum = 0
  }
}
