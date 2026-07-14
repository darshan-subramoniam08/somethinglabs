import type { ResearchDataset } from '../types'

// SYNTHETIC demonstration data only. Values follow Michaelis-Menten
// v = Vmax·[S]/(Km + [S]) with Vmax = 1.0 mM/s and Km = 2.0 mM, plus small (~3%)
// scatter. authors: [] and no citation, because this is not from a real study.
export const BIOLOGY_DATASETS: ResearchDataset[] = [
  {
    id: 'ds-enzyme-rate-substrate',
    title: '[Synthetic Demo] Enzyme Reaction Rate vs. Substrate Concentration',
    authors: [],
    isSynthetic: true,
    discipline: 'biology',
    simulationId: 'enzyme-kinetics',
    description:
      'Demonstration dataset of initial reaction rate measured across a range of substrate concentrations for a single enzyme, showing the hyperbolic Michaelis-Menten saturation curve (Vmax ≈ 1.0 mM/s, Km ≈ 2.0 mM).',
    methodology:
      'Initial rates were measured at fixed enzyme concentration across increasing [S]. Values are synthetic, generated from the Michaelis-Menten model with ~3% random scatter added to emulate assay variability.',
    variables: [
      { key: 'substrate', label: 'Substrate [S]', unit: 'mM' },
      { key: 'rate', label: 'Reaction Rate', unit: 'mM/s' },
    ],
    dataPoints: [
      { substrate: 0.5, rate: 0.19 },
      { substrate: 1.0, rate: 0.34 },
      { substrate: 2.0, rate: 0.49 },
      { substrate: 4.0, rate: 0.68 },
      { substrate: 6.0, rate: 0.74 },
      { substrate: 8.0, rate: 0.81 },
      { substrate: 10.0, rate: 0.85 },
    ],
    // kcat·enzymeConc = Vmax = 1.0 (2.0 × 0.5); km = 2.0 reproduces the study conditions.
    suggestedParams: { substrateConc: 5.0, enzymeConc: 0.5, kcat: 2.0, km: 2.0 },
    license: 'Synthetic — public domain demonstration data',
  },
]
