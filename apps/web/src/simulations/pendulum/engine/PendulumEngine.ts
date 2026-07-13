import {
  type PendulumParams,
  type PendulumState,
  PENDULUM_DT,
  PENDULUM_HISTORY_MAX,
  theoreticalPeriod,
} from './PendulumTypes'

interface AngState { theta: number; omega: number }

// Full nonlinear pendulum integrated with RK4 (accurate at large angles):
//   d²θ/dt² = −(g/L)·sinθ − (b/mL²)·(dθ/dt) + (A/L)·cos(ω_d·t)
export class PendulumEngine {
  private params: PendulumParams
  state: PendulumState

  private prevTheta = 0
  private lastCrossTime = -1
  private sampleAccum = 0

  constructor(params: PendulumParams) {
    this.params = { ...params }
    this.state = this.buildInitialState(params)
  }

  private buildInitialState(params: PendulumParams): PendulumState {
    const theta = (params.initialAngle * Math.PI) / 180
    const energy = this.computeEnergy(theta, 0, params)
    this.prevTheta = theta
    this.lastCrossTime = -1
    return {
      theta,
      omega: 0,
      time: 0,
      energy,
      periodMeasured: 0,
      periodTheory: theoreticalPeriod(params.length, params.gravity),
      oscillationCount: 0,
      history: [{ t: 0, theta, omega: 0, ke: energy.kinetic, pe: energy.potential, total: energy.total }],
    }
  }

  private computeEnergy(theta: number, omega: number, params: PendulumParams) {
    const { mass, length, gravity } = params
    const kinetic = 0.5 * mass * length * length * omega * omega
    const potential = mass * gravity * length * (1 - Math.cos(theta))
    return { kinetic, potential, total: kinetic + potential }
  }

  private deriv(s: AngState, t: number): AngState {
    const { gravity: g, length: L, mass: m, damping: b, driveAmplitude: A, driveFrequency: fd } = this.params
    const omegaD = 2 * Math.PI * fd
    const dOmega =
      -(g / L) * Math.sin(s.theta)
      - (b / (m * L * L)) * s.omega
      + (A / L) * Math.cos(omegaD * t)
    return { theta: s.omega, omega: dOmega }
  }

  private rk4(s: AngState, t: number, dt: number): AngState {
    const add = (a: AngState, b: AngState, h: number): AngState => ({ theta: a.theta + b.theta * h, omega: a.omega + b.omega * h })
    const k1 = this.deriv(s, t)
    const k2 = this.deriv(add(s, k1, dt / 2), t + dt / 2)
    const k3 = this.deriv(add(s, k2, dt / 2), t + dt / 2)
    const k4 = this.deriv(add(s, k3, dt), t + dt)
    return {
      theta: s.theta + (dt / 6) * (k1.theta + 2 * k2.theta + 2 * k3.theta + k4.theta),
      omega: s.omega + (dt / 6) * (k1.omega + 2 * k2.omega + 2 * k3.omega + k4.omega),
    }
  }

  step(): void {
    const dt = PENDULUM_DT
    const next = this.rk4({ theta: this.state.theta, omega: this.state.omega }, this.state.time, dt)

    // Positive-going zero crossing → measure period
    if (this.prevTheta < 0 && next.theta >= 0) {
      if (this.lastCrossTime >= 0) {
        this.state.periodMeasured = this.state.time - this.lastCrossTime
        this.state.oscillationCount++
      }
      this.lastCrossTime = this.state.time
    }
    this.prevTheta = next.theta

    this.state.theta = next.theta
    this.state.omega = next.omega
    this.state.time += dt
    this.state.energy = this.computeEnergy(next.theta, next.omega, this.params)

    this.sampleAccum += dt
    if (this.sampleAccum >= 0.02) {
      this.sampleAccum = 0
      this.state.history.push({
        t:     parseFloat(this.state.time.toFixed(3)),
        theta: parseFloat(next.theta.toFixed(4)),
        omega: parseFloat(next.omega.toFixed(4)),
        ke:    parseFloat(this.state.energy.kinetic.toFixed(4)),
        pe:    parseFloat(this.state.energy.potential.toFixed(4)),
        total: parseFloat(this.state.energy.total.toFixed(4)),
      })
      if (this.state.history.length > PENDULUM_HISTORY_MAX) this.state.history.shift()
    }
  }

  updateParams(params: PendulumParams): void {
    const angleChanged = params.initialAngle !== this.params.initialAngle
    this.params = { ...params }
    this.state.periodTheory = theoreticalPeriod(params.length, params.gravity)
    // Re-arm from rest only when the starting angle is changed or motion hasn't begun.
    if (angleChanged || this.state.time === 0) {
      this.state = this.buildInitialState(params)
    }
  }

  reset(params: PendulumParams): void {
    this.params = { ...params }
    this.sampleAccum = 0
    this.state = this.buildInitialState(params)
  }
}
