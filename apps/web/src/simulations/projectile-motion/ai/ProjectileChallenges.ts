import type { ExperimentChallenge } from '@/types/ai'

export const PROJECTILE_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'optimal-angle',
    title: 'The Perfect Launch Angle',
    concept: 'optimal angle',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'With air resistance OFF, try launching at different angles with the same speed. One angle sends the projectile farther than any other. Can you predict which?',
    predictionPrompt: 'Without air resistance, which launch angle gives the maximum range?',
    predictionOptions: ['30°', '45°', '60°', '90°'],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Launch at 30°, note the range. Then try 45°, then 60°.',
      'Notice that 30° and 60° give the SAME range — why?',
      'Confirm 45° is the maximum.',
    ],
    reflectionPrompt:
      'Range R = v₀²sin(2θ)/g is maximized when sin(2θ)=1, i.e. θ=45°. Why do complementary angles (30° and 60°) produce identical ranges?',
    aiExplanation: {
      beginner:  'At 45° you get the best trade-off between how fast the ball goes forward and how long it stays in the air. Too flat and it lands quickly; too steep and it goes up instead of out. 45° is the sweet spot.',
      ap:        'R = v₀²sin(2θ)/g peaks at θ=45° because sin(2θ) maxes at 2θ=90°. Complementary angles θ and 90°−θ give the same sin(2θ), hence equal range.',
      engineering: 'Maximizing R(θ) = v₀²sin(2θ)/g: dR/dθ = 2v₀²cos(2θ)/g = 0 ⇒ θ=45°. The symmetry sin(2θ)=sin(180°−2θ) yields the complementary-angle equivalence.',
    },
  },
  {
    id: 'air-resistance',
    title: 'How Air Changes the Answer',
    concept: 'air resistance',
    modes: ['ap', 'engineering'],
    intro:
      'Turn air resistance ON. The dashed grey ghost curve shows the no-drag path for comparison. Does 45° still give the maximum range with drag?',
    predictionPrompt: 'With air resistance ON, the optimal launch angle for maximum range is...',
    predictionOptions: [
      'Still exactly 45°',
      'Lower than 45° (around 35-40°)',
      'Higher than 45° (around 50-55°)',
      'Drag has no effect on optimal angle',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Compare the real trajectory to the grey ghost (no-drag) curve.',
      'Sweep the angle with drag on and find where range peaks.',
      'Notice the trajectory becomes asymmetric — steeper on the way down.',
    ],
    reflectionPrompt:
      'With drag, the optimal angle drops below 45°. Why does spending less time fighting gravity vertically help when air resistance is present?',
    aiExplanation: {
      ap:        'Drag grows with v², so a flatter launch keeps speed lower for less of the flight and reduces cumulative drag losses. The optimum shifts to roughly 35-40° depending on the drag parameters.',
      engineering: 'With quadratic drag F=½ρCdA v², the range functional no longer has a closed form; numerically the optimum angle falls below 45° and decreases further as the drag parameter ρCdA/m increases.',
    },
  },
  {
    id: 'moon-gravity',
    title: 'Golf on the Moon',
    concept: 'gravity',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'Set gravity to Moon (1.62 m/s²) with air resistance off, and compare the range to Earth (9.81 m/s²) at the same launch speed and angle.',
    predictionPrompt: 'On the Moon (g=1.62) vs Earth (g=9.81), same launch, the Moon range is about...',
    predictionOptions: [
      'The same — angle and speed are identical',
      'About 6× Earth\'s range',
      'About 2× Earth\'s range',
      'Shorter, because there\'s no air',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Launch on Earth, record the range.',
      'Switch to Moon gravity, same angle/speed, record again.',
      'Compute the ratio — is it close to 9.81/1.62 ≈ 6?',
    ],
    reflectionPrompt:
      'Range is inversely proportional to g (R ∝ 1/g). Since Earth gravity is ~6× the Moon\'s, the Moon range is ~6× larger. Why does weaker gravity keep the projectile aloft longer?',
    aiExplanation: {
      beginner:  'The Moon pulls down about six times more gently than Earth, so the projectile hangs in the air much longer and travels roughly six times farther with the exact same launch.',
      ap:        'R = v₀²sin(2θ)/g is inversely proportional to g. The ratio R_moon/R_earth = g_earth/g_moon = 9.81/1.62 ≈ 6.1, so the Moon range is about six times larger.',
      engineering: 'Since R ∝ 1/g for the drag-free case, scaling g down by 6.05× scales R up by the same factor. Flight time t = 2v₀sinθ/g also scales as 1/g, compounding into the range increase.',
    },
  },
]

export function generateProjectileChips(airResistance: boolean, gravity: number, isRunning: boolean): string[] {
  if (!isRunning) {
    return ['What angle gives the max range?', 'How does gravity affect range?', 'Suggest an experiment']
  }
  const chips = ['Why is 45° optimal?']
  if (airResistance) chips.push('How does air resistance change the path?')
  if (gravity < 5) chips.push('Why does it travel so far here?')
  chips.push('Why is the trajectory a parabola?')
  return chips.slice(0, 4)
}
