import type { ExperimentChallenge } from '@/types/ai'

export const PENDULUM_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'mass-independence',
    title: 'Does Mass Matter?',
    concept: 'mass independence',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'Set an angle and release the pendulum, noting its period. Then change the mass (AP mode) and release from the same angle. Does a heavier bob swing slower, faster, or the same?',
    predictionPrompt: 'If you increase the mass of the bob (same length, same angle), the period will...',
    predictionOptions: [
      'Increase — heavier is slower',
      'Stay exactly the same',
      'Decrease — heavier is faster',
      'Become irregular',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Note the measured period at the current mass.',
      'Change the mass and release from the identical angle.',
      'Compare the measured periods — are they the same?',
    ],
    reflectionPrompt:
      'The period T = 2π√(L/g) contains no mass term. Why does the pendulum period not depend on the mass of the bob?',
    aiExplanation: {
      beginner:  'A heavier bob is pulled harder by gravity, but it also resists changing motion more — the two effects cancel out exactly. So the period stays the same no matter the mass.',
      ap:        'T = 2π√(L/g) has no mass dependence. Gravity provides the restoring torque ∝ m while the rotational inertia ∝ m, so mass cancels in the equation of motion — identical to why all objects fall at the same rate.',
      engineering: 'In mL²θ̈ = −mgL sinθ, the mass m cancels on both sides, leaving θ̈ = −(g/L)sinθ. The dynamics — and hence the period — are independent of m (in the undamped, undriven case).',
    },
  },
  {
    id: 'small-angle-breakdown',
    title: 'When the Formula Fails',
    concept: 'small-angle approximation',
    modes: ['ap', 'engineering'],
    intro:
      'The famous period formula T = 2π√(L/g) assumes small angles. Release from 10°, then from 60°, and compare the measured period to the formula in Measurements.',
    predictionPrompt: 'As you increase the release angle past ~45°, the true period compared to 2π√(L/g) will...',
    predictionOptions: [
      'Stay exactly equal at all angles',
      'Become noticeably longer than the formula',
      'Become shorter than the formula',
      'Oscillate randomly',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Release from 10° — compare measured period to theory (should match closely).',
      'Release from 60° — note the measured period now exceeds the formula.',
      'Watch the % error readout grow with angle.',
    ],
    reflectionPrompt:
      'At large angles the true period grows above 2π√(L/g). The approximation replaces sinθ with θ — why does that make the restoring force too strong at large angles?',
    aiExplanation: {
      ap:        'The formula uses sinθ ≈ θ, valid only for small θ. Since sinθ < θ for θ>0, the real restoring force is weaker than the linear approximation, so the true period is longer. At 60° the error is already several percent.',
      engineering: 'The exact period T = 4√(L/g)·K(sin(θ₀/2)) uses the complete elliptic integral K. Expanding: T ≈ 2π√(L/g)·(1 + θ₀²/16 + ...). The leading correction grows with amplitude, so the small-angle formula systematically under-predicts at large θ₀.',
    },
  },
  {
    id: 'resonance',
    title: 'Finding Resonance',
    concept: 'resonance',
    modes: ['engineering'],
    intro:
      'In Engineering mode, add a driving force and sweep its frequency. There is one special frequency where the swing amplitude grows dramatically. Can you find it?',
    predictionPrompt: 'The driven pendulum reaches maximum amplitude when the drive frequency equals...',
    predictionOptions: [
      'Any frequency — amplitude is constant',
      'The natural frequency f₀ = √(g/L)/(2π)',
      'Exactly twice the natural frequency',
      'The highest possible frequency',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Note the resonance frequency f₀ shown in the controls.',
      'Set drive amplitude > 0 and sweep drive frequency toward f₀.',
      'Watch the amplitude peak as you approach f₀; the phase portrait shows a limit cycle.',
    ],
    reflectionPrompt:
      'Amplitude peaks when the drive frequency matches the natural frequency f₀ = √(g/L)/(2π). Why does driving at the natural frequency pump energy in most efficiently?',
    aiExplanation: {
      engineering: 'Resonance occurs when the drive frequency matches f₀ = √(g/L)/(2π). At resonance the driving force stays in phase with the velocity, doing positive work every cycle, so energy accumulates until damping losses balance the input — producing a large-amplitude limit cycle in the phase portrait.',
    },
  },
]

export function generatePendulumChips(initialAngle: number, damping: number, isRunning: boolean): string[] {
  if (!isRunning) {
    return ['Does mass affect the period?', 'What is the period formula?', 'Suggest an experiment']
  }
  const chips: string[] = []
  if (initialAngle > 30) chips.push('Why is the period longer than the formula?')
  else chips.push('Why does the period stay constant?')
  if (damping > 0) chips.push('Why is the swing dying down?')
  else chips.push('Why is total energy constant?')
  chips.push('What determines the period?')
  return chips.slice(0, 4)
}
