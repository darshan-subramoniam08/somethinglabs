// State vector and parameter types for the Rotational Dynamics simulation.
// The physics engine operates exclusively on these plain-object types.

export type GeometryType = 'disk' | 'ring' | 'rod'

// ODE state — the variables being integrated over time.
// Index signature required for the generic integrators to iterate keys.
export interface RotationalState extends Record<string, number> {
  theta: number   // angular position (rad)
  omega: number   // angular velocity (rad/s)
}

// Fixed parameters — do not change during a single simulation run
export interface RotationalParams {
  mass: number              // kg
  radius: number            // m
  appliedForce: number      // N (tangential)
  forceRadius: number       // m (radial distance of force application)
  frictionCoefficient: number
  geometry: GeometryType
  noiseAmplitude: number    // rad/s² — experimental noise toggle
}

// Derived quantities — computed each step, not integrated
export interface RotationalDerived {
  momentOfInertia: number   // kg·m²
  netTorque: number         // N·m
  angularAcceleration: number // rad/s²
  kineticEnergy: number     // J
  angularMomentum: number   // kg·m²/s
  appliedTorque: number     // N·m (gross, before friction)
  frictionTorque: number    // N·m
}

export const DEFAULT_PARAMS: RotationalParams = {
  mass: 1.0,
  radius: 0.5,
  appliedForce: 2.0,
  forceRadius: 0.5,
  frictionCoefficient: 0.0,
  geometry: 'disk',
  noiseAmplitude: 0.0,
}

export const DEFAULT_STATE: RotationalState = {
  theta: 0,
  omega: 0,
}
