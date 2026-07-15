import type { ExperimentChallenge } from '@/types/ai'
import type { Scenario, FrictionMode } from '../engine/DynamicsTypes'

export const DYNAMICS_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'mass-acceleration',
    title: 'Does Doubling Mass Halve Acceleration?',
    concept: 'Newton\'s second law',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'With a fixed applied force on a frictionless surface, predict what happens to the acceleration when you double the mass of the block.',
    predictionPrompt: 'You keep the applied force the same but double the mass. The acceleration will...',
    predictionOptions: ['Double', 'Stay the same', 'Halve', 'Become zero'],
    predictionCorrectIndex: 2,
    observationPrompts: [
      'Note the acceleration in Measurements at the current mass.',
      'Double the mass slider and read the acceleration again.',
      'Check the ratio — is the new acceleration half the old one?',
    ],
    reflectionPrompt:
      'From a = F/m, acceleration is inversely proportional to mass. Why does the same force produce less acceleration on a heavier object?',
    aiExplanation: {
      beginner:  'Force equals mass times acceleration (F = ma), so a = F/m. If you double the mass with the same force, the acceleration is cut in half — a heavier object is harder to speed up.',
      ap:        'Newton\'s second law a = F_net/m makes acceleration inversely proportional to mass. Doubling m halves a for the same net force; the velocity-vs-time graph\'s slope halves accordingly.',
      engineering: 'For constant net force, a ∝ 1/m. The relationship is exact in the frictionless case; with friction the normal force (and thus friction) also scales with weight, which changes the net force too.',
    },
  },
  {
    id: 'static-vs-kinetic',
    title: 'Static vs. Kinetic Friction',
    concept: 'friction transition',
    modes: ['ap', 'engineering'],
    intro:
      'Set μ static to about 0.5 and μ kinetic to about 0.3 (AP mode). Slowly increase the applied force from zero and watch when the block finally breaks free — then watch what happens to the friction once it slides.',
    predictionPrompt: 'As you increase the applied force from zero on a stationary block with friction, what happens?',
    predictionOptions: [
      'The block moves immediately, however small the force',
      'The block stays still until the force exceeds μₛN, then slides with a smaller kinetic friction',
      'The block never moves regardless of force',
      'Kinetic friction is larger than maximum static friction',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Increase applied force slowly and watch the "Friction mode" readout switch from Static to Kinetic.',
      'Note the applied force at which the block breaks free — compare to μₛN in Measurements.',
      'Once sliding, compare the kinetic friction |f| to the maximum static value μₛN.',
    ],
    reflectionPrompt:
      'The block doesn\'t move until the applied force exceeds the maximum static friction μₛN, and once moving, kinetic friction (μₖN) is smaller. Why is it harder to start something sliding than to keep it sliding?',
    aiExplanation: {
      ap:        'Static friction adjusts up to a maximum of μₛN to prevent motion; only when the applied force exceeds μₛN does the block move. Once sliding, kinetic friction μₖN applies, and because μₖ < μₛ, the resisting force drops — which is why objects often lurch forward as they break free.',
      engineering: 'Static friction is a constraint force bounded by μₛN; kinetic friction is a constitutive force μₖN opposing velocity. The μₖ < μₛ inequality produces the characteristic stick-slip behavior and the discontinuity in friction at the onset of motion.',
    },
  },
  {
    id: 'atwood-machine',
    title: 'The Atwood Machine',
    concept: 'connected objects',
    modes: ['engineering'],
    intro:
      'Switch to the Atwood Machine scenario (Engineering mode). Two masses hang over a pulley connected by a string. Predict the acceleration of the system before pressing play.',
    predictionPrompt: 'For two masses m₁ and m₂ over an ideal pulley, the acceleration of the system is...',
    predictionOptions: [
      '(m₁ + m₂)g',
      '(m₂ − m₁)g / (m₁ + m₂)',
      'g, always',
      '(m₂ − m₁)g',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Set m₁ and m₂ to different values and read the predicted acceleration.',
      'Compare the numerical (simulated) acceleration to the analytical formula in Measurements.',
      'Make the masses equal — what happens to the acceleration?',
    ],
    reflectionPrompt:
      'The acceleration is (m₂−m₁)g/(m₁+m₂). Derive this by writing Newton\'s second law for each mass and eliminating the tension. Why is the acceleration zero when the masses are equal?',
    aiExplanation: {
      engineering: 'Writing T − m₁g = m₁a for the rising mass and m₂g − T = m₂a for the falling mass, adding eliminates T: (m₂−m₁)g = (m₁+m₂)a, so a = (m₂−m₁)g/(m₁+m₂). When m₁ = m₂ the net driving force is zero, so the system stays in equilibrium (a = 0). The tension is T = 2m₁m₂g/(m₁+m₂).',
    },
  },
]

export function generateDynamicsChips(scenario: Scenario, hasFriction: boolean, mode: FrictionMode, isRunning: boolean): string[] {
  if (scenario === 'atwood') {
    return isRunning ? ['Why is the acceleration less than g?', 'How is the tension found?', 'What if the masses are equal?'] : ['What is an Atwood machine?', 'Derive the acceleration', 'Suggest an experiment']
  }
  if (!isRunning) return ['What is a free-body diagram?', 'What is Newton\'s second law?', 'Suggest an experiment']
  const chips: string[] = []
  if (mode === 'static') chips.push('Why isn\'t the block moving?')
  else if (mode === 'kinetic') chips.push('Why did the block start sliding?')
  if (hasFriction) chips.push('What is the difference between static and kinetic friction?')
  else chips.push('Why does doubling mass halve acceleration?')
  chips.push('How do I read the free-body diagram?')
  return chips.slice(0, 4)
}
