// State and parameter types for the Projectile Motion lab.

export interface TrajectoryPoint { x: number; y: number }

export interface ProjectileState {
  x: number
  y: number
  vx: number
  vy: number
  time: number
  trajectory: TrajectoryPoint[]
  hasLanded: boolean
  maxHeight: number
  range: number
  flightTime: number
  ax: number
  ay: number
}

export interface ProjectileParams {
  launchAngle: number       // degrees 0-90
  launchSpeed: number       // m/s 1-50
  mass: number              // kg 0.1-10
  gravity: number           // m/s² 1-20
  airResistance: boolean    // AP+
  dragCoefficient: number   // Cd 0.01-1.0 (Engineering)
  airDensity: number        // ρ 0.5-2.0 (Engineering)
  crossSectionArea: number  // A 0.001-0.1 (Engineering)
}

export const PROJECTILE_DT = 1 / 120
export const TRAJECTORY_MAX = 2000

export const DEFAULT_PARAMS: ProjectileParams = {
  launchAngle:      45,
  launchSpeed:      25,
  mass:             1.0,
  gravity:          9.81,
  airResistance:    false,
  dragCoefficient:  0.3,
  airDensity:       1.225,
  crossSectionArea: 0.01,
}

export interface ProjectilePreset {
  id: string
  label: string
  mass: number
  dragCoefficient: number
  crossSectionArea: number
}

export const PROJECTILE_PRESETS: ProjectilePreset[] = [
  { id: 'baseball',   label: 'Baseball',   mass: 0.145, dragCoefficient: 0.3, crossSectionArea: 0.0042 },
  { id: 'basketball', label: 'Basketball', mass: 0.625, dragCoefficient: 0.5, crossSectionArea: 0.0452 },
  { id: 'cannonball', label: 'Cannonball', mass: 4.0,   dragCoefficient: 0.1, crossSectionArea: 0.0079 },
]

// Analytic no-drag reference (used for range/height readouts and the ghost trajectory).
export function analyticRange(speed: number, angleDeg: number, g: number): number {
  const a = (angleDeg * Math.PI) / 180
  return (speed * speed * Math.sin(2 * a)) / g
}

export function analyticMaxHeight(speed: number, angleDeg: number, g: number): number {
  const a = (angleDeg * Math.PI) / 180
  return (speed * speed * Math.sin(a) ** 2) / (2 * g)
}
