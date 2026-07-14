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

export interface ResearchDataset {
  id: string
  title: string
  authors: string[]              // empty array + isSynthetic:true for demo data — never fabricate real names
  institution?: string
  year?: number
  citation?: string              // full citation string or DOI — required for anything claiming to be real
  isSynthetic: boolean           // true = demonstration data only, must be visually labeled as such
  discipline: 'physics' | 'chemistry' | 'biology'
  simulationId?: string          // links to a matching simulation, if any
  description: string
  methodology?: string
  variables: { key: string; label: string; unit: string }[]   // e.g. [{key:'length', label:'Pendulum Length', unit:'m'}, {key:'period', label:'Period', unit:'s'}]
  dataPoints: Record<string, number>[]   // each row keyed by variable.key
  suggestedParams?: Record<string, number>  // if simulationId is set, the parameter values that reproduce this study's conditions
  license?: string               // e.g. "CC-BY-4.0" or "Used with permission — contact author"
}
