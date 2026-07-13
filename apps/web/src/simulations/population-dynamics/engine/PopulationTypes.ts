// State and parameter types for the Population Dynamics (Lotka-Volterra) lab.

export interface PopulationHistoryRow {
  t: number
  prey: number
  pred: number
}

export interface PopulationState {
  prey: number
  predators: number
  time: number
  history: PopulationHistoryRow[]
  equilibriumPrey: number      // γ/δ
  equilibriumPredator: number  // α/β
}

export interface PopulationParams {
  initialPrey: number          // 10-500
  initialPredators: number     // 5-200
  alpha: number                // prey birth rate (0.1-2.0)
  beta: number                 // predation rate (0.001-0.05)
  gamma: number                // predator death rate (0.1-2.0)
  delta: number                // predator reproduction efficiency (0.001-0.05)
  carryingCapacity: number     // 0 = disabled; >0 adds logistic term αx(1-x/K)
  integrator: 'rk4' | 'euler'  // Engineering: compare numerical stability
}

export const POP_TIME_STEP = 0.02   // dt per sub-step
export const POP_HISTORY_MAX = 4000

export const DEFAULT_PARAMS: PopulationParams = {
  initialPrey:       100,
  initialPredators:  20,
  alpha:             1.0,
  beta:              0.02,
  gamma:             0.8,
  delta:             0.015,
  carryingCapacity:  0,
  integrator:        'rk4',
}
