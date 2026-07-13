import {
  type PopulationParams,
  type PopulationState,
  POP_TIME_STEP,
  POP_HISTORY_MAX,
} from './PopulationTypes'

interface Vec2 { x: number; y: number }

// Lotka-Volterra predator-prey engine.
//   dx/dt = αx(1 - x/K) − βxy   (logistic prey growth when K > 0)
//   dy/dt = δxy − γy
// Integrated with RK4 by default (closed orbits); Euler available to demonstrate
// the artificial outward spiral drift on this energy-conserving system.
export class PopulationEngine {
  private params: PopulationParams
  state: PopulationState

  private sampleAccum = 0

  constructor(params: PopulationParams) {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
  }

  private buildInitialState(params: PopulationParams): PopulationState {
    return {
      prey:                params.initialPrey,
      predators:           params.initialPredators,
      time:                0,
      history:             [{ t: 0, prey: params.initialPrey, pred: params.initialPredators }],
      equilibriumPrey:      params.delta > 0 ? params.gamma / params.delta : 0,
      equilibriumPredator:  params.beta  > 0 ? params.alpha / params.beta  : 0,
    }
  }

  private deriv(p: Vec2): Vec2 {
    const { alpha, beta, gamma, delta, carryingCapacity: K } = this.params
    const x = Math.max(0, p.x)
    const y = Math.max(0, p.y)
    const preyGrowth = K > 0 ? alpha * x * (1 - x / K) : alpha * x
    return {
      x: preyGrowth - beta * x * y,
      y: delta * x * y - gamma * y,
    }
  }

  private rk4(p: Vec2, dt: number): Vec2 {
    const k1 = this.deriv(p)
    const k2 = this.deriv({ x: p.x + (dt / 2) * k1.x, y: p.y + (dt / 2) * k1.y })
    const k3 = this.deriv({ x: p.x + (dt / 2) * k2.x, y: p.y + (dt / 2) * k2.y })
    const k4 = this.deriv({ x: p.x + dt * k3.x, y: p.y + dt * k3.y })
    return {
      x: p.x + (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
      y: p.y + (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
    }
  }

  private euler(p: Vec2, dt: number): Vec2 {
    const d = this.deriv(p)
    return { x: p.x + dt * d.x, y: p.y + dt * d.y }
  }

  step(): void {
    const dt = POP_TIME_STEP
    let p: Vec2 = { x: this.state.prey, y: this.state.predators }
    p = this.params.integrator === 'euler' ? this.euler(p, dt) : this.rk4(p, dt)

    this.state.prey      = Math.max(0, p.x)
    this.state.predators = Math.max(0, p.y)
    this.state.time     += dt

    this.sampleAccum += dt
    if (this.sampleAccum >= 0.1) {   // ~10 Hz history samples
      this.sampleAccum = 0
      this.state.history.push({
        t:    parseFloat(this.state.time.toFixed(2)),
        prey: parseFloat(this.state.prey.toFixed(2)),
        pred: parseFloat(this.state.predators.toFixed(2)),
      })
      if (this.state.history.length > POP_HISTORY_MAX) this.state.history.shift()
    }
  }

  updateParams(params: PopulationParams): void {
    this.params = { ...params }
    this.state.equilibriumPrey     = params.delta > 0 ? params.gamma / params.delta : 0
    this.state.equilibriumPredator = params.beta  > 0 ? params.alpha / params.beta  : 0
  }

  reset(params: PopulationParams): void {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
    this.sampleAccum = 0
  }

  // Growth-rate readout for the Engineering dx/dt-vs-x graph.
  preyGrowthRate(): number {
    return this.deriv({ x: this.state.prey, y: this.state.predators }).x
  }
}
