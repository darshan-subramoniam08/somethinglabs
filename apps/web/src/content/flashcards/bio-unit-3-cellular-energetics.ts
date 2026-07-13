import type { BankFlashcard } from '../types'

export const BIO_UNIT_3_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'bio-u3-fc-001',
    apUnit: 'bio-unit-3',
    simulationId: 'enzyme-kinetics',
    front: 'What do V_max and K_m mean in Michaelis-Menten kinetics?',
    back: 'V_max is the maximum reaction rate, reached when the enzyme is saturated (V_max = k_cat·[E]_total). K_m is the substrate concentration at which rate = ½V_max; low K_m = high substrate affinity. Rate follows v = V_max·[S]/(K_m + [S]).',
  },
  {
    id: 'bio-u3-fc-002',
    apUnit: 'bio-unit-3',
    simulationId: 'enzyme-kinetics',
    front: 'Competitive vs noncompetitive inhibition — effect on V_max and K_m',
    back: 'Competitive (binds active site): apparent K_m increases, V_max unchanged — excess substrate can overcome it. Noncompetitive (binds elsewhere): V_max decreases, K_m unchanged — substrate cannot displace it.',
  },
  {
    id: 'bio-u3-fc-003',
    apUnit: 'bio-unit-3',
    simulationId: 'enzyme-kinetics',
    front: 'How do temperature and pH affect enzyme activity?',
    back: 'Both give bell-shaped activity curves with an optimum. Rising temperature speeds reactions up to the optimum, then denatures the enzyme (activity crashes). Each enzyme has an optimal pH (e.g. pepsin ~2, trypsin ~8); deviations alter side-chain charges and active-site shape, reducing activity.',
  },
  {
    id: 'bio-u3-fc-004',
    apUnit: 'bio-unit-3',
    simulationId: 'enzyme-kinetics',
    front: 'What is enzyme saturation, and why does it cap the rate?',
    back: 'At high substrate, essentially all active sites are occupied, so the enzyme works at maximum turnover — adding more substrate cannot help. The rate plateaus at V_max because the fixed amount of enzyme is the bottleneck.',
  },
]
