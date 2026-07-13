import type { ExperimentChallenge } from '@/types/ai'
import type { InhibitorType } from '../engine/EnzymeTypes'

export const ENZYME_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'saturation',
    title: 'Does Rate Rise Forever?',
    concept: 'saturation',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'Increase the substrate concentration [S] step by step and watch the reaction rate v on the gauge and the v-vs-[S] graph. Does adding more substrate always make the reaction faster?',
    predictionPrompt: 'As you keep increasing [S], what happens to the reaction rate v?',
    predictionOptions: [
      'It keeps rising in a straight line forever',
      'It rises then levels off at a maximum (Vmax)',
      'It rises then falls back down',
      'It stays completely flat',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Drag [S] from low to high and watch the rate gauge.',
      'On the v-vs-[S] graph, notice the curve flattening toward Vmax.',
      'Watch the enzymes in the view — at high [S] almost all appear occupied.',
    ],
    reflectionPrompt:
      'The rate plateaus because every enzyme active site is busy — the enzyme is saturated. Why does having a fixed amount of enzyme impose a hard ceiling on the rate?',
    aiExplanation: {
      beginner:  'Each enzyme can only work on one substrate at a time. Once every enzyme is busy, adding more substrate cannot speed things up — the rate maxes out at Vmax. That plateau is enzyme saturation.',
      ap:        'v = Vmax·[S]/(Km+[S]). As [S] ≫ Km, v → Vmax. The hyperbola asymptotes because [E]_total is fixed, so the maximum turnover is kcat·[E]_total regardless of how much substrate you add.',
      engineering: 'The rate law saturates because the enzyme pool is finite: at [S] ≫ Km nearly all enzyme is in the ES complex, so v → kcat·[E]_total = Vmax. The approach is hyperbolic with half-saturation at [S] = Km.',
    },
  },
  {
    id: 'competitive-inhibition',
    title: 'What Does a Competitive Inhibitor Change?',
    concept: 'inhibition',
    modes: ['ap', 'engineering'],
    intro:
      'Switch the inhibitor type to Competitive and raise [I]. Watch the apparent Vmax and Km readouts, and how the v-vs-[S] and Lineweaver-Burk plots shift.',
    predictionPrompt: 'A competitive inhibitor is added. What happens to Vmax and Km?',
    predictionOptions: [
      'Both Vmax and Km increase',
      'Km increases, Vmax stays the same',
      'Vmax decreases, Km stays the same',
      'Both decrease',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Read apparent Km before and after adding the inhibitor.',
      'Read apparent Vmax — does it move?',
      'On Lineweaver-Burk, note the lines meet at the same y-intercept (1/Vmax).',
    ],
    reflectionPrompt:
      'A competitive inhibitor raises apparent Km but leaves Vmax untouched. Why can enough substrate always overcome a competitive inhibitor?',
    aiExplanation: {
      ap:        'Competitive inhibitors bind the active site, raising apparent Km by (1+[I]/Ki) but leaving Vmax unchanged. Enough substrate out-competes the inhibitor, so the reaction still reaches the same Vmax — on Lineweaver-Burk the y-intercept (1/Vmax) is unchanged while the slope steepens.',
      engineering: 'Competitive inhibition modifies Km_app = Km(1+[I]/Ki) with Vmax fixed. Because the inhibitor and substrate compete for the same site, saturating [S] displaces the inhibitor, recovering full Vmax. The Lineweaver-Burk lines share a y-intercept and pivot about it.',
    },
  },
  {
    id: 'enzyme-concentration',
    title: 'Double the Enzyme',
    concept: 'Vmax',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'The enzyme amount [E] sets how much product can be made per second. Predict what doubling [E] does to Vmax and to Km, then test it.',
    predictionPrompt: 'You double the enzyme concentration [E]. What happens to Vmax and Km?',
    predictionOptions: [
      'Vmax doubles, Km unchanged',
      'Km doubles, Vmax unchanged',
      'Both double',
      'Neither changes',
    ],
    predictionCorrectIndex: 0,
    observationPrompts: [
      'Note Vmax, then double [E] and read Vmax again.',
      'Check whether Km moved at all.',
      'Watch the v-vs-[S] curve rise to a higher plateau.',
    ],
    reflectionPrompt:
      'Vmax doubles because Vmax = kcat·[E]_total, but Km stays fixed because it is a property of the enzyme-substrate pair, not the amount of enzyme. Why is Km independent of enzyme concentration?',
    aiExplanation: {
      beginner:  'More enzyme means more workers, so the top speed (Vmax) goes up in proportion. But Km — the substrate level for half-speed — depends on how tightly the enzyme grips substrate, not how many enzymes there are, so it stays the same.',
      ap:        'Vmax = kcat·[E]_total scales linearly with [E], so doubling enzyme doubles Vmax. Km = (k₋₁+kcat)/k₁ depends only on rate constants of the enzyme-substrate interaction, independent of [E]_total.',
      engineering: 'Vmax ∝ [E]_total by definition, while Km is a ratio of intrinsic rate constants. Doubling [E] rescales the whole v-vs-[S] hyperbola vertically without shifting its half-saturation point.',
    },
  },
]

export function generateEnzymeChips(inhibitorType: InhibitorType, isRunning: boolean): string[] {
  if (!isRunning) {
    return ['What is enzyme saturation?', 'What are Vmax and Km?', 'Suggest an experiment']
  }
  const chips = ['Why does the rate level off?', 'What does Km mean?']
  if (inhibitorType !== 'none') chips.push('How does this inhibitor work?')
  else chips.push('What happens if I double the enzyme?')
  return chips.slice(0, 4)
}
