import type { Integrator } from '@/types/physics'

// Euler — first-order, fastest, least stable.
// Intentionally exposed so Engineering mode can demonstrate numerical error.
export const EulerIntegrator: Integrator = {
  name: 'Euler',
  step<S extends Record<string, number>>(
    state: S,
    derivative: (s: S, t: number) => S,
    t: number,
    dt: number
  ): S {
    const d = derivative(state, t)
    const next = {} as S
    for (const k in state) {
      (next as Record<string, number>)[k] = state[k] + d[k] * dt
    }
    return next
  },
}

// RK4 — fourth-order Runge-Kutta. Default for production accuracy.
// Halves error per step compared to RK2; standard in rigid-body physics.
export const RK4Integrator: Integrator = {
  name: 'RK4',
  step<S extends Record<string, number>>(
    state: S,
    derivative: (s: S, t: number) => S,
    t: number,
    dt: number
  ): S {
    const add = (a: S, b: S, scale: number): S => {
      const out = {} as S
      for (const k in a) {
        (out as Record<string, number>)[k] = a[k] + b[k] * scale
      }
      return out
    }

    const k1 = derivative(state, t)
    const k2 = derivative(add(state, k1, dt / 2), t + dt / 2)
    const k3 = derivative(add(state, k2, dt / 2), t + dt / 2)
    const k4 = derivative(add(state, k3, dt), t + dt)

    const next = {} as S
    for (const k in state) {
      ;(next as Record<string, number>)[k] =
        state[k] + (dt / 6) * (k1[k] + 2 * k2[k] + 2 * k3[k] + k4[k])
    }
    return next
  },
}

export const INTEGRATORS = {
  euler: EulerIntegrator,
  rk4: RK4Integrator,
} as const

export type IntegratorKey = keyof typeof INTEGRATORS
