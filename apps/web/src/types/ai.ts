import type { SimulationMode } from './simulation'

export type ExpertiseLevel = SimulationMode | 'research'

export type ChallengePhase = 'intro' | 'predict' | 'experiment' | 'observe' | 'reflect' | 'complete'

// Full snapshot of simulation quantities at a point in time
export interface SimulationSnapshot {
  omega: number
  theta: number
  alpha: number
  torque: number
  kineticEnergy: number
  momentOfInertia: number
  angularMomentum: number
  frictionTorque: number
  elapsed: number
}

// Parameter snapshot
export interface SimulationParams {
  mass: number
  radius: number
  appliedForce: number
  forceRadius: number
  frictionCoefficient: number
  geometry: string
}

// Rich context passed to the AI service on every call
export interface SimulationContext {
  simulationId: string
  snapshot: SimulationSnapshot | null
  params: SimulationParams
  recentActions: string[]
  mode: SimulationMode
  isRunning: boolean
}

export interface Explanation {
  headline: string
  body: string
  deepDive?: string       // expanded, on-demand section
  equations?: string[]
  relatedConcepts?: string[]
  level: ExpertiseLevel
  misconceptionNote?: string
}

export interface Misconception {
  id: string
  description: string
  correction: Explanation
  confidence: number  // 0–1
}

export interface ExperimentSuggestion {
  title: string
  description: string
  paramChanges: Record<string, number | string>
  hypothesis: string
}

// A structured guided investigation
export interface ExperimentChallenge {
  id: string
  title: string
  concept: string
  modes: ExpertiseLevel[]
  intro: string
  predictionPrompt: string
  predictionOptions: string[]
  predictionCorrectIndex: number
  observationPrompts: string[]
  reflectionPrompt: string
  aiExplanation: Partial<Record<ExpertiseLevel, string>>
}

// Glossary entry tied to a physics symbol
export interface ConceptGlossaryEntry {
  symbol: string
  name: string
  definition: string
  equation?: string
  intuition: string
  relatedConcepts: string[]
  color: string
}
