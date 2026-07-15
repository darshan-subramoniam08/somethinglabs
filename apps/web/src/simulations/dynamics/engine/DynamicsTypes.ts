// State and parameter types for the Newton's Laws / Dynamics lab.

export interface Vec2 { x: number; y: number }

export type Scenario = 'block' | 'atwood'
export type FrictionMode = 'none' | 'static' | 'kinetic'

// A named force for the free-body diagram. `vec` is the world-frame vector (N).
export interface ForceVector {
  key: 'weight' | 'normal' | 'applied' | 'friction' | 'net'
  label: string
  vec: Vec2
  magnitude: number
}

export interface DynamicsHistoryRow {
  t: number
  position: number     // along-incline displacement (block) or m1 height (atwood), m
  velocity: number     // m/s
  acceleration: number // m/s²
}

export interface DynamicsState {
  time: number
  // Block scenario
  position: number     // displacement along incline (m)
  velocity: number     // along-incline velocity (m/s)
  acceleration: number // along-incline acceleration (m/s²)
  frictionMode: FrictionMode
  normalForce: number
  frictionForce: number   // signed magnitude along the incline tangent
  maxStaticFriction: number
  forces: ForceVector[]   // for the free-body diagram (block, or block 1 in atwood)
  // Atwood scenario
  tension: number
  atwoodForces2: ForceVector[]  // FBD for the second mass
  history: DynamicsHistoryRow[]
}

export interface DynamicsParams {
  mass: number          // kg (block, or m1 in atwood)
  mass2: number         // kg (m2 in atwood)
  appliedForce: number  // N
  forceAngle: number    // degrees from horizontal
  inclineAngle: number  // degrees (0-45)
  muStatic: number      // static friction coefficient
  muKinetic: number     // kinetic friction coefficient
  gravity: number       // m/s²
  scenario: Scenario
}

export const DYNAMICS_DT = 1 / 120
export const DYNAMICS_HISTORY_MAX = 3000

export const DEFAULT_PARAMS: DynamicsParams = {
  mass:         2.0,
  mass2:        3.0,
  appliedForce: 10,
  forceAngle:   0,
  inclineAngle: 0,
  muStatic:     0,    // frictionless by default so Beginner isolates F = ma
  muKinetic:    0,
  gravity:      9.81,
  scenario:     'block',
}

// Analytical Atwood acceleration: a = (m2 − m1)·g / (m1 + m2)
export function atwoodAcceleration(m1: number, m2: number, g: number): number {
  return ((m2 - m1) * g) / (m1 + m2)
}

export function atwoodTension(m1: number, m2: number, g: number): number {
  return (2 * m1 * m2 * g) / (m1 + m2)
}
