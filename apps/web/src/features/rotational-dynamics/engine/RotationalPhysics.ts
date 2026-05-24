import { SimulationEngine } from '@/shared/simulation/SimulationEngine'
import { DataRecorder } from '@/shared/simulation/DataRecorder'
import { CHART_COLORS } from '@/shared/graphing/chartConfig'
import type {
  RotationalState,
  RotationalParams,
  RotationalDerived,
} from './RotationalTypes'

// Moment of inertia for standard geometries
const MOMENT_OF_INERTIA: Record<string, (m: number, r: number) => number> = {
  disk: (m, r) => 0.5 * m * r * r,
  ring: (m, r) => m * r * r,
  rod:  (m, r) => (1 / 12) * m * (2 * r) ** 2,
}

export class RotationalPhysicsEngine extends SimulationEngine<RotationalState> {
  private params: RotationalParams

  constructor(params: RotationalParams) {
    const recorder = new DataRecorder(3000)
    recorder.registerChannel({ key: 'omega',       label: 'Angular Velocity',     unit: 'rad/s', color: CHART_COLORS.angularVel })
    recorder.registerChannel({ key: 'alpha',       label: 'Angular Acceleration', unit: 'rad/s²', color: CHART_COLORS.angularAcc })
    recorder.registerChannel({ key: 'torque',      label: 'Net Torque',           unit: 'N·m',   color: CHART_COLORS.torque })
    recorder.registerChannel({ key: 'kineticEnergy', label: 'Kinetic Energy',     unit: 'J',     color: CHART_COLORS.energy })
    recorder.registerChannel({ key: 'angularMomentum', label: 'Angular Momentum', unit: 'kg·m²/s', color: CHART_COLORS.momentum })

    super({ theta: 0, omega: 0 }, recorder)
    this.params = params
  }

  private getDerived(state: RotationalState): RotationalDerived {
    const { mass, radius, appliedForce, forceRadius, frictionCoefficient, geometry } = this.params
    const I = MOMENT_OF_INERTIA[geometry](mass, radius)
    const appliedTorque = appliedForce * forceRadius
    const frictionTorque =
      Math.abs(state.omega) > 1e-6
        ? -Math.sign(state.omega) * frictionCoefficient * mass * 9.81 * radius
        : 0
    const netTorque = appliedTorque + frictionTorque
    const alpha = netTorque / I
    const kineticEnergy = 0.5 * I * state.omega ** 2
    const angularMomentum = I * state.omega

    return {
      momentOfInertia: I,
      netTorque,
      angularAcceleration: alpha,
      kineticEnergy,
      angularMomentum,
      appliedTorque,
      frictionTorque,
    }
  }

  protected derivative(state: RotationalState, _t: number): RotationalState {
    const { angularAcceleration } = this.getDerived(state)
    const noise = this.params.noiseAmplitude * (Math.random() * 2 - 1)
    return {
      theta: state.omega,
      omega: angularAcceleration + noise,
    }
  }

  protected override onStep(state: RotationalState, _dt: number): RotationalState {
    // Normalize theta to [−π, π] to prevent floating point growth
    return {
      ...state,
      theta: ((state.theta + Math.PI) % (2 * Math.PI)) - Math.PI,
    }
  }

  protected getSnapshot(): Record<string, number> {
    const derived = this.getDerived(this.state)
    return {
      omega: this.state.omega,
      alpha: derived.angularAcceleration,
      torque: derived.netTorque,
      kineticEnergy: derived.kineticEnergy,
      angularMomentum: derived.angularMomentum,
    }
  }

  // Accessor for rendering and UI
  getDerivedState(): RotationalDerived {
    return this.getDerived(this.state)
  }

  updateParams(params: RotationalParams): void {
    this.params = params
  }
}
