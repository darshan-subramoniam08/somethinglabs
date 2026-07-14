import type { ResearchDataset } from '../types'

// SYNTHETIC demonstration data only. Values follow T = 2π√(L/g) with g = 9.81 m/s²
// plus small (~1%) measurement-style scatter so it doesn't look artificially perfect.
// authors: [] and no citation, because this is not from a real study.
export const PHYSICS_DATASETS: ResearchDataset[] = [
  {
    id: 'ds-pendulum-period-length',
    title: '[Synthetic Demo] Pendulum Period vs. Length',
    authors: [],
    isSynthetic: true,
    discipline: 'physics',
    simulationId: 'pendulum',
    description:
      'Demonstration dataset of a simple pendulum\'s period measured at several string lengths, at small swing amplitude. Illustrates the T ∝ √L relationship predicted by T = 2π√(L/g).',
    methodology:
      'For each length the pendulum was released from ~10° and the period timed. Values are synthetic, generated from the ideal small-angle model with ~1% random scatter added to emulate timing/measurement error.',
    variables: [
      { key: 'length', label: 'Pendulum Length', unit: 'm' },
      { key: 'period', label: 'Period', unit: 's' },
    ],
    dataPoints: [
      { length: 0.2, period: 0.89 },
      { length: 0.4, period: 1.28 },
      { length: 0.6, period: 1.55 },
      { length: 0.8, period: 1.79 },
      { length: 1.0, period: 2.01 },
      { length: 1.2, period: 2.21 },
      { length: 1.5, period: 2.44 },
    ],
    suggestedParams: { length: 1.0, gravity: 9.81, initialAngle: 10, mass: 1.0 },
    license: 'Synthetic — public domain demonstration data',
  },
]
