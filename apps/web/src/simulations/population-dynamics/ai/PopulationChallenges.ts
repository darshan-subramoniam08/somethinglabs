import type { ExperimentChallenge } from '@/types/ai'

export const POPULATION_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'predator-lag',
    title: 'Why Do Predators Peak After Prey?',
    concept: 'predator-prey lag',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'Start with 100 prey and 20 predators. Press play and watch the two curves on the Population vs Time graph. Notice that the predator peak arrives AFTER the prey peak, never at the same moment.',
    predictionPrompt: 'When prey numbers are at their highest, what are the predators doing?',
    predictionOptions: [
      'Predators are also at their peak',
      'Predators are still rising — they peak later',
      'Predators are at their lowest',
      'Predators stay perfectly constant',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Find a prey peak on the graph. Where is the predator curve at that moment?',
      'Count roughly how long after the prey peak the predator peak arrives.',
      'Open the phase portrait (AP mode) — the loop direction shows this lag.',
    ],
    reflectionPrompt:
      'Predators need time to convert eaten prey into new predators. Why does this reproductive delay guarantee the peaks can never coincide?',
    aiExplanation: {
      beginner:  'When there is lots of prey, predators have plenty to eat, so they slowly have more babies. That takes time, so the predator population keeps climbing even after the prey has started to drop — the predator peak always comes later.',
      ap:        'The predator equation dy/dt = δxy − γy only grows while prey x is large. Predators keep increasing until δx drops below γ, which happens after prey has already peaked and begun falling. This built-in phase lag is roughly a quarter-cycle.',
      engineering: 'The linearized system about the equilibrium (γ/δ, α/β) has purely imaginary eigenvalues ±i√(αγ), producing a 90° phase offset between prey and predator oscillations — the quarter-period lag you observe.',
    },
  },
  {
    id: 'predator-death-paradox',
    title: 'The Predator Death Paradox',
    concept: 'equilibrium',
    modes: ['ap', 'engineering'],
    intro:
      'Increase the predator death rate γ. You might expect more prey to die overall since... wait, no — think carefully. What happens to the AVERAGE prey population when predators die faster?',
    predictionPrompt: 'You raise the predator death rate γ. What happens to the average prey population over a full cycle?',
    predictionOptions: [
      'Average prey decreases — fewer predators means... something',
      'Average prey increases — less predation pressure',
      'Average prey stays exactly the same',
      'Prey goes extinct immediately',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Note the average prey level, then increase γ and compare.',
      'Check the equilibrium prey value γ/δ in Measurements — does it rise?',
      'Watch where the population cycles now center.',
    ],
    reflectionPrompt:
      'The average prey population equals the equilibrium value γ/δ, which RISES when γ increases. Killing predators faster paradoxically supports MORE prey. How does this connect to real pest-control efforts that sometimes backfire?',
    aiExplanation: {
      ap:        'The time-averaged prey population equals the equilibrium γ/δ. Raising γ directly raises this ratio, so average prey increases. This is the classic Lotka-Volterra paradox — the average of each species depends only on the OTHER species\' parameters.',
      engineering: 'Integrating dy/dt = 0 over a period gives ⟨x⟩ = γ/δ exactly. Perturbing γ upward shifts the entire orbit center to a higher mean prey level — a counterintuitive result with real consequences for pesticide-induced pest resurgence.',
    },
  },
  {
    id: 'oscillation-amplitude',
    title: 'What Controls the Swing Size?',
    concept: 'amplitude',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'Some ecosystems have gentle population changes; others have wild booms and busts. Experiment with the initial prey and predator counts to find what makes the oscillations large versus small.',
    predictionPrompt: 'What determines whether the population cycles are large (big booms/busts) or small (gentle)?',
    predictionOptions: [
      'The total number of animals',
      'How far the starting point is from the equilibrium',
      'Only the predator birth rate',
      'Nothing — amplitude is always the same',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Set initial populations FAR from the equilibrium values shown in Measurements.',
      'Then set them exactly AT the equilibrium (γ/δ, α/β) and press play.',
      'Compare the amplitude of the cycles in each case.',
    ],
    reflectionPrompt:
      'Starting exactly at the equilibrium point gives no oscillation at all — the populations sit still. The further you start from it, the bigger the cycles. Why is the equilibrium a "center" rather than an attractor?',
    aiExplanation: {
      beginner:  'The equilibrium is a perfectly balanced point where births and deaths cancel. If you start right on it, nothing changes. The further you begin from that balance, the bigger the swings — like a swing pushed harder starts from further back.',
      ap:        'Lotka-Volterra orbits are closed loops around the center (γ/δ, α/β). The amplitude is set entirely by the initial distance from that center — there is no damping to shrink or grow the loop, so each cycle repeats identically.',
      engineering: 'The system conserves the quantity V = δx − γln(x) + βy − αln(y). Each initial condition fixes a level set of V — a closed orbit. Larger initial deviation selects a larger level set, hence larger amplitude; the center itself is a neutrally stable fixed point.',
    },
  },
]

export function generatePopulationChips(prey: number, predators: number, isRunning: boolean): string[] {
  if (!isRunning) {
    return ['What is a predator-prey cycle?', 'What is the equilibrium point?', 'Suggest an experiment']
  }
  const chips: string[] = []
  if (predators > prey) chips.push('Why are predators declining now?')
  else chips.push('Why do the cycles repeat?')
  chips.push('Why do predators peak after prey?')
  chips.push('What happens if I raise predator death rate?')
  return chips.slice(0, 4)
}
