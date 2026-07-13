// State and parameter types for the Enzyme Kinetics (Michaelis-Menten) lab.

export type InhibitorType = 'none' | 'competitive' | 'noncompetitive'

export interface EnzymeHistoryRow {
  t: number
  substrate: number
  product: number
  rate: number
}

export interface EnzymeState {
  substrateConc: number
  productConc: number
  enzymeConc: number
  complexConc: number    // [ES], rapid-equilibrium approximation
  reactionRate: number   // v, mM/s
  time: number
  vmax: number           // apparent Vmax (mM/s)
  km: number             // apparent Km (mM)
  history: EnzymeHistoryRow[]
}

export interface EnzymeParams {
  substrateConc: number    // initial [S], 0.1-10 mM
  enzymeConc: number       // [E]_total, 0.01-1.0 mM
  kcat: number             // turnover number, 0.1-10 s⁻¹
  km: number               // intrinsic Km, 0.1-5.0 mM
  inhibitorType: InhibitorType
  inhibitorConc: number    // [I], 0-5 mM
}

// Fixed inhibition constant (mM) — the [I] at which the effect factor doubles.
export const KI = 1.0

export const ENZYME_TIME_STEP = 0.01
export const ENZYME_HISTORY_MAX = 4000

export const DEFAULT_PARAMS: EnzymeParams = {
  substrateConc: 5.0,
  enzymeConc:    0.5,
  kcat:          2.0,
  km:            1.0,
  inhibitorType: 'none',
  inhibitorConc: 0,
}

// Apparent kinetic constants given inhibition.
export function apparentConstants(params: EnzymeParams): { vmax: number; km: number } {
  const vmaxBase = params.kcat * params.enzymeConc
  const factor = 1 + params.inhibitorConc / KI
  if (params.inhibitorType === 'competitive' && params.inhibitorConc > 0) {
    return { vmax: vmaxBase, km: params.km * factor }
  }
  if (params.inhibitorType === 'noncompetitive' && params.inhibitorConc > 0) {
    return { vmax: vmaxBase / factor, km: params.km }
  }
  return { vmax: vmaxBase, km: params.km }
}

// Michaelis-Menten rate at a given substrate concentration.
export function michaelisMenten(s: number, vmax: number, km: number): number {
  return (vmax * s) / (km + s)
}
