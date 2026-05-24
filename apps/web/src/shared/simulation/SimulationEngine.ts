import { RK4Integrator } from './Integrators'
import { DataRecorder } from './DataRecorder'
import type { Integrator } from '@/types/physics'

// Abstract base class for all simulation engines.
// Each simulation plugin extends this and implements:
//   - initialState()
//   - derivative()
//   - onStep()          (optional: apply constraints, clamp values)
//   - getSnapshot()     (maps state → PhysicsSnapshot for recording)

export abstract class SimulationEngine<S extends Record<string, number>> {
  protected state: S
  protected time = 0
  protected integrator: Integrator = RK4Integrator
  readonly recorder: DataRecorder

  constructor(initialState: S, recorder: DataRecorder) {
    this.state = { ...initialState }
    this.recorder = recorder
  }

  // Subclasses define the ODE: dS/dt = f(S, t)
  protected abstract derivative(state: S, t: number): S

  // Called after each integration step — apply constraints, friction, clamps
  protected onStep(_state: S, _dt: number): S { return _state }

  // Maps current state to a flat snapshot for recording
  protected abstract getSnapshot(): Record<string, number>

  step(dt: number): void {
    this.state = this.integrator.step(this.state, this.derivative.bind(this), this.time, dt)
    this.state = this.onStep(this.state, dt)
    this.time += dt
    this.recorder.record({ time: this.time, ...this.getSnapshot() })
  }

  getState(): Readonly<S> {
    return this.state
  }

  getTime(): number {
    return this.time
  }

  reset(initialState: S): void {
    this.state = { ...initialState }
    this.time = 0
    this.recorder.reset()
  }

  setIntegrator(integrator: Integrator): void {
    this.integrator = integrator
  }
}
