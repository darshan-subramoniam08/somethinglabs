// State and parameter types for the Pendulum / Simple Harmonic Motion lab.

export interface PendulumEnergy { kinetic: number; potential: number; total: number }

export interface PendulumHistoryRow {
  t: number
  theta: number       // radians
  omega: number
  ke: number
  pe: number
  total: number
}

export interface PendulumState {
  theta: number       // radians from vertical
  omega: number       // angular velocity (rad/s)
  time: number
  energy: PendulumEnergy
  periodMeasured: number   // s (from zero crossings)
  periodTheory: number     // 2π√(L/g)
  oscillationCount: number
  history: PendulumHistoryRow[]
}

export interface PendulumParams {
  length: number         // 0.1-3.0 m
  mass: number           // 0.1-5.0 kg
  gravity: number        // 1-20 m/s²
  initialAngle: number   // 1-170 degrees
  damping: number        // 0-2.0 (AP+)
  driveAmplitude: number // 0-0.5 (Engineering)
  driveFrequency: number // 0.1-5.0 Hz (Engineering)
}

export const PENDULUM_DT = 1 / 240
export const PENDULUM_HISTORY_MAX = 4000

export const DEFAULT_PARAMS: PendulumParams = {
  length:         1.0,
  mass:           1.0,
  gravity:        9.81,
  initialAngle:   30,
  damping:        0,
  driveAmplitude: 0,
  driveFrequency: 1.0,
}

export function theoreticalPeriod(length: number, gravity: number): number {
  return 2 * Math.PI * Math.sqrt(length / gravity)
}

// Natural (resonant) frequency in Hz: f₀ = √(g/L)/(2π)
export function naturalFrequency(length: number, gravity: number): number {
  return Math.sqrt(gravity / length) / (2 * Math.PI)
}
