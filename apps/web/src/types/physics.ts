// Core physics primitives used across all simulations

export interface Vec2 {
  x: number
  y: number
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface Quaternion {
  x: number
  y: number
  z: number
  w: number
}

// A timestamped physics snapshot for data recording
export interface PhysicsSnapshot {
  time: number
  [quantity: string]: number
}

// Numerical integrator interface — every integrator implements this
export interface Integrator {
  name: string
  step<S extends Record<string, number>>(
    state: S,
    derivative: (s: S, t: number) => S,
    t: number,
    dt: number
  ): S
}

export type IntegratorType = 'euler' | 'rk4' | 'verlet'
