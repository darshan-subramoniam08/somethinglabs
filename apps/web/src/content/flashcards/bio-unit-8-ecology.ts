import type { BankFlashcard } from '../types'

export const BIO_UNIT_8_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'bio-u8-fc-001',
    apUnit: 'bio-unit-8',
    simulationId: 'population-dynamics',
    front: 'Exponential vs logistic growth: equations and curve shapes',
    back: 'Exponential: dN/dt = rN → J-shaped curve, unlimited resources. Logistic: dN/dt = rN(1−N/K) → S-shaped curve that levels off at carrying capacity K as resources become limiting.',
  },
  {
    id: 'bio-u8-fc-002',
    apUnit: 'bio-unit-8',
    simulationId: 'population-dynamics',
    front: 'What is carrying capacity (K), and where is growth rate fastest in logistic growth?',
    back: 'K is the maximum population an environment can sustain long-term. In logistic growth the total growth rate dN/dt is greatest at N = K/2, and per-capita growth r(1−N/K) declines to zero at N = K.',
  },
  {
    id: 'bio-u8-fc-003',
    apUnit: 'bio-unit-8',
    simulationId: 'population-dynamics',
    front: 'Density-dependent vs density-independent limiting factors',
    back: 'Density-dependent factors intensify as a population grows (competition, predation, disease) and drive logistic leveling. Density-independent factors (weather, natural disasters, fire) affect the same proportion regardless of population size.',
  },
  {
    id: 'bio-u8-fc-004',
    apUnit: 'bio-unit-8',
    simulationId: 'population-dynamics',
    front: 'Predator-prey cycles: why does the predator peak lag the prey peak?',
    back: 'Modeled by Lotka-Volterra (dx/dt = αx − βxy, dy/dt = δxy − γy). Predators need time to reproduce off abundant prey, so their peak trails the prey peak by about a quarter cycle. The populations orbit the equilibrium point (γ/δ, α/β).',
  },
]
