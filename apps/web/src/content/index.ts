import type { BankQuestion, BankFlashcard, FrqPrompt } from './types'

// Questions
import { PHYSICS_UNIT_1_QUESTIONS } from './questions/physics-unit-1-kinematics'
import { PHYSICS_UNIT_2_QUESTIONS } from './questions/physics-unit-2-dynamics'
import { PHYSICS_UNIT_6_QUESTIONS } from './questions/physics-unit-6-shm'
import { PHYSICS_UNIT_7_QUESTIONS } from './questions/physics-unit-7-rotation'
import { BIO_UNIT_2_QUESTIONS } from './questions/bio-unit-2-cell-transport'
import { BIO_UNIT_3_QUESTIONS } from './questions/bio-unit-3-cellular-energetics'
import { BIO_UNIT_5_QUESTIONS } from './questions/bio-unit-5-genetics'
import { BIO_UNIT_8_QUESTIONS } from './questions/bio-unit-8-ecology'

// Flashcards
import { PHYSICS_UNIT_1_FLASHCARDS } from './flashcards/physics-unit-1-kinematics'
import { PHYSICS_UNIT_2_FLASHCARDS } from './flashcards/physics-unit-2-dynamics'
import { PHYSICS_UNIT_6_FLASHCARDS } from './flashcards/physics-unit-6-shm'
import { PHYSICS_UNIT_7_FLASHCARDS } from './flashcards/physics-unit-7-rotation'
import { BIO_UNIT_2_FLASHCARDS } from './flashcards/bio-unit-2-cell-transport'
import { BIO_UNIT_3_FLASHCARDS } from './flashcards/bio-unit-3-cellular-energetics'
import { BIO_UNIT_5_FLASHCARDS } from './flashcards/bio-unit-5-genetics'
import { BIO_UNIT_8_FLASHCARDS } from './flashcards/bio-unit-8-ecology'

// FRQs
import { PHYSICS_UNIT_1_FRQS } from './frq/physics-unit-1-kinematics'
import { PHYSICS_UNIT_2_FRQS } from './frq/physics-unit-2-dynamics'
import { PHYSICS_UNIT_6_FRQS } from './frq/physics-unit-6-shm'
import { PHYSICS_UNIT_7_FRQS } from './frq/physics-unit-7-rotation'
import { BIO_UNIT_2_FRQS } from './frq/bio-unit-2-cell-transport'
import { BIO_UNIT_3_FRQS } from './frq/bio-unit-3-cellular-energetics'
import { BIO_UNIT_5_FRQS } from './frq/bio-unit-5-genetics'
import { BIO_UNIT_8_FRQS } from './frq/bio-unit-8-ecology'

export const ALL_QUESTIONS: BankQuestion[] = [
  ...PHYSICS_UNIT_1_QUESTIONS,
  ...PHYSICS_UNIT_2_QUESTIONS,
  ...PHYSICS_UNIT_6_QUESTIONS,
  ...PHYSICS_UNIT_7_QUESTIONS,
  ...BIO_UNIT_2_QUESTIONS,
  ...BIO_UNIT_3_QUESTIONS,
  ...BIO_UNIT_5_QUESTIONS,
  ...BIO_UNIT_8_QUESTIONS,
]

export const ALL_FLASHCARDS: BankFlashcard[] = [
  ...PHYSICS_UNIT_1_FLASHCARDS,
  ...PHYSICS_UNIT_2_FLASHCARDS,
  ...PHYSICS_UNIT_6_FLASHCARDS,
  ...PHYSICS_UNIT_7_FLASHCARDS,
  ...BIO_UNIT_2_FLASHCARDS,
  ...BIO_UNIT_3_FLASHCARDS,
  ...BIO_UNIT_5_FLASHCARDS,
  ...BIO_UNIT_8_FLASHCARDS,
]

export const ALL_FRQS: FrqPrompt[] = [
  ...PHYSICS_UNIT_1_FRQS,
  ...PHYSICS_UNIT_2_FRQS,
  ...PHYSICS_UNIT_6_FRQS,
  ...PHYSICS_UNIT_7_FRQS,
  ...BIO_UNIT_2_FRQS,
  ...BIO_UNIT_3_FRQS,
  ...BIO_UNIT_5_FRQS,
  ...BIO_UNIT_8_FRQS,
]

// AP unit → simulation id mapping (for cross-referencing progress by unit)
export const UNIT_SIMULATION: Record<string, string> = {
  'physics-unit-1': 'projectile-motion',
  'physics-unit-2': 'dynamics',
  'physics-unit-6': 'pendulum',
  'physics-unit-7': 'rotational-dynamics',
  'bio-unit-2': 'diffusion-osmosis',
  'bio-unit-3': 'enzyme-kinetics',
  'bio-unit-5': 'genetics',
  'bio-unit-8': 'population-dynamics',
}

export function questionsForUnit(apUnit: string): BankQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.apUnit === apUnit)
}
export function flashcardsForUnit(apUnit: string): BankFlashcard[] {
  return ALL_FLASHCARDS.filter((c) => c.apUnit === apUnit)
}
export function frqsForUnit(apUnit: string): FrqPrompt[] {
  return ALL_FRQS.filter((f) => f.apUnit === apUnit)
}

export function questionsForSimulation(simulationId: string): BankQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.simulationId === simulationId)
}
export function frqsForSimulation(simulationId: string): FrqPrompt[] {
  return ALL_FRQS.filter((f) => f.simulationId === simulationId)
}
export function flashcardById(id: string): BankFlashcard | undefined {
  return ALL_FLASHCARDS.find((c) => c.id === id)
}

// AP unit → human label (for dashboards / practice headers)
export const UNIT_LABELS: Record<string, string> = {
  'physics-unit-1': 'Kinematics (Projectile Motion)',
  'physics-unit-2': 'Dynamics (Newton\'s Laws)',
  'physics-unit-6': 'Simple Harmonic Motion',
  'physics-unit-7': 'Torque & Rotational Motion',
  'bio-unit-2': 'Cell Transport',
  'bio-unit-3': 'Cellular Energetics (Enzymes)',
  'bio-unit-5': 'Heredity (Genetics)',
  'bio-unit-8': 'Ecology (Populations)',
}

export const ALL_UNITS = Object.keys(UNIT_SIMULATION)

export type { BankQuestion, BankFlashcard, FrqPrompt } from './types'
