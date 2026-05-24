// AI service types — platform-wide

import type { SimulationMode } from './simulation'

export type ExpertiseLevel = SimulationMode | 'research'

export interface SimulationContext {
  simulationId: string
  currentState: Record<string, number>
  recentEvents: string[]
  mode: SimulationMode
}

export interface Explanation {
  headline: string
  body: string
  equations?: string[]       // LaTeX strings
  relatedConcepts?: string[] // concept IDs in the knowledge graph
  level: ExpertiseLevel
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
  paramChanges: Record<string, number>
  hypothesis: string
}
