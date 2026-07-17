// State and parameter types for the Genetics & Heredity lab (Punnett + Hardy-Weinberg).

export type SubMode = 'punnett' | 'hardyweinberg'
export type CrossType = 'monohybrid' | 'dihybrid'
export type Genotype = 'AA' | 'Aa' | 'aa'

export interface PunnettResult {
  gametes1: string[]
  gametes2: string[]
  grid: string[][]                    // grid[row][col] = offspring genotype (canonical)
  genotypeRatio: Record<string, number>
  phenotypeRatio: Record<string, number>
  totalCells: number
}

export interface HWHistoryRow {
  gen: number
  p: number
  q: number
  freqAA: number
  freqAa: number
  freqaa: number
}

export interface HWState {
  p: number
  q: number
  generation: number
  freqAA: number
  freqAa: number
  freqaa: number
  atEquilibrium: boolean
  dots: Genotype[]                    // sampled population for the dot view
  history: HWHistoryRow[]
}

export interface GeneticsState {
  punnett: PunnettResult
  hw: HWState
}

export interface GeneticsParams {
  subMode: SubMode
  // Punnett
  crossType: CrossType
  parent1: string                     // e.g. 'Aa' or 'AaBb'
  parent2: string
  // Hardy-Weinberg
  initialP: number                    // starting allele frequency of A (0-1)
  populationSize: number              // finite → genetic drift
  fitnessAA: number                   // 0-1
  fitnessAa: number
  fitnessaa: number
  mutationRate: number                // A → a per generation
  migrationRate: number               // fraction replaced from a source pop (p_source = 0.5)
}

export const GENETICS_DOT_COUNT = 120
export const HW_GEN_INTERVAL = 0.4    // seconds of playback per generation
export const HW_MAX_GEN = 200
export const HW_HISTORY_MAX = 500

export const DEFAULT_PARAMS: GeneticsParams = {
  subMode:        'punnett',
  crossType:      'monohybrid',
  parent1:        'Aa',
  parent2:        'Aa',
  initialP:       0.5,
  populationSize: 500,
  fitnessAA:      1.0,
  fitnessAa:      1.0,
  fitnessaa:      1.0,
  mutationRate:   0.0,
  migrationRate:  0.0,
}
