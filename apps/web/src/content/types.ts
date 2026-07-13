export interface BankQuestion {
  id: string                     // stable, unique, e.g. "phys-u7-001"
  apUnit: string                 // "physics-unit-7"
  simulationId?: string          // links back to a simulation, e.g. "rotational-dynamics"
  level: 'beginner' | 'ap' | 'engineering'
  question: string
  options: string[]
  correctIndex: number
  explanation: string
  misconceptionTag?: string      // optional, links to the misconception library
}

export interface BankFlashcard {
  id: string
  apUnit: string
  simulationId?: string
  front: string
  back: string
}

export interface FrqPrompt {
  id: string
  apUnit: string
  simulationId?: string
  prompt: string                 // full FRQ-style question, College Board phrasing
  rubricPoints: string[]         // each a distinct, gradeable point a full-credit answer must include
  sampleResponse?: string        // optional model answer for reference
}
