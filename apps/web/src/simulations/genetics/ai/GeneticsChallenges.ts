import type { ExperimentChallenge } from '@/types/ai'
import type { SubMode } from '../engine/GeneticsTypes'

export const GENETICS_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'monohybrid-3to1',
    title: 'The 3:1 Monohybrid Ratio',
    concept: 'Mendelian ratios',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'Set both parents to Aa (heterozygous) in Punnett mode. Before filling in the square, predict the phenotype ratio of the offspring (dominant : recessive).',
    predictionPrompt: 'For a monohybrid cross Aa × Aa, what is the expected phenotype ratio (dominant : recessive)?',
    predictionOptions: ['1 : 1', '3 : 1', '9 : 3 : 3 : 1', '1 : 2 : 1'],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Fill in all four cells of the Punnett square and check your answer.',
      'Count how many boxes show the dominant phenotype vs recessive.',
      'Note the genotype ratio (1 AA : 2 Aa : 1 aa) beneath the phenotype ratio.',
    ],
    reflectionPrompt:
      'The genotype ratio is 1:2:1 but the phenotype ratio is 3:1. Why do three different-looking boxes (AA, Aa, Aa) all show the same dominant phenotype?',
    aiExplanation: {
      beginner:  'Each parent passes one allele. The four equally-likely combinations are AA, Aa, Aa, aa. Since one dominant allele is enough to show the dominant trait, AA and both Aa boxes look dominant — that\'s 3 dominant to 1 recessive.',
      ap:        'A monohybrid Aa × Aa cross gives a 1 AA : 2 Aa : 1 aa genotype ratio. Because A is dominant, AA and Aa share a phenotype, collapsing the ratio to 3 dominant : 1 recessive. Only the homozygous recessive aa (¼) shows the recessive trait.',
      engineering: 'The 3:1 ratio is the marginal distribution over phenotype of the independent binomial allele transmission. Genotype frequencies follow (½A + ½a)² = ¼AA + ½Aa + ¼aa; dominance is a many-to-one map collapsing {AA,Aa} → dominant.',
    },
  },
  {
    id: 'selection-against-recessive',
    title: 'Selection Against a Recessive Allele',
    concept: 'Hardy-Weinberg selection',
    modes: ['ap', 'engineering'],
    intro:
      'Switch to Hardy-Weinberg mode (Engineering for full controls). Start with p = 0.5, then lower the fitness of the homozygous recessive genotype w(aa) (e.g. to 0.5 or 0) and press play. Predict what happens to the recessive allele frequency q over many generations.',
    predictionPrompt: 'If homozygous recessive (aa) individuals have reduced fitness, what happens to the recessive allele frequency q over generations?',
    predictionOptions: [
      'q increases toward 1',
      'q decreases but never quite reaches 0 (recessives hide in heterozygotes)',
      'q stays constant — HW equilibrium',
      'q instantly drops to 0 in one generation',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Watch the allele-frequency graph — is q rising or falling?',
      'Notice the dot population shifting away from amber (aa) toward blue/violet.',
      'Observe how the decline slows as q gets small — why can\'t selection remove it completely?',
    ],
    reflectionPrompt:
      'Selection against aa lowers q, but the rate slows as q shrinks. Explain why recessive alleles are hard to eliminate entirely (hint: where do recessive alleles "hide"?).',
    aiExplanation: {
      ap:        'Selection against the recessive phenotype removes aa individuals, lowering q each generation. But recessive alleles carried by heterozygotes (Aa) are shielded from selection because Aa shows the dominant phenotype. As q falls, a larger fraction of the remaining a alleles sit in heterozygotes, so selection becomes increasingly inefficient — q approaches but never reaches 0.',
      engineering: 'With w(aa) = 1−s, Δq ≈ −s·q²(1−q)/(1−sq²). The q² term means the response weakens sharply as q→0 because homozygous recessives become rare; the allele persists in heterozygotes (frequency 2pq), which are not selected against.',
    },
  },
  {
    id: 'genetic-drift-small-vs-large',
    title: 'Genetic Drift: Small vs. Large Populations',
    concept: 'genetic drift',
    modes: ['engineering'],
    intro:
      'In Hardy-Weinberg mode with no selection (all fitness = 1), compare a small population (size ~20) to a large one (size ~2000), both starting at p = 0.5. Press play several times for each and watch the allele-frequency graph.',
    predictionPrompt: 'With no selection, how does population size affect the generation-to-generation change in allele frequency?',
    predictionOptions: [
      'Small and large populations behave identically',
      'The small population shows larger, more erratic swings (drift); the large one stays near 0.5',
      'The large population drifts more than the small one',
      'Neither changes at all without selection',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Run the small population (size 20) a few times — does p wander far from 0.5? Does it sometimes fix at 0 or 1?',
      'Run the large population (size 2000) — how close does p stay to 0.5?',
      'Compare the "erraticness" of the two allele-frequency curves.',
    ],
    reflectionPrompt:
      'Even with no selection, the small population\'s allele frequency wanders and can fix at 0 or 1. Why is random genetic drift stronger in small populations?',
    aiExplanation: {
      engineering: 'Genetic drift is sampling error: each generation\'s alleles are a finite sample of the previous gene pool. The standard deviation of the frequency change scales as √(pq/2N), so halving N increases the drift magnitude by √2. In small populations this random walk can carry an allele all the way to fixation (p=1) or loss (p=0) purely by chance, with no selection involved.',
    },
  },
]

export function generateGeneticsChips(subMode: SubMode, hasSelection: boolean, smallPop: boolean, isRunning: boolean): string[] {
  if (subMode === 'punnett') {
    return ['Why is the ratio 3:1?', 'What is a dihybrid cross?', 'Suggest an experiment']
  }
  // Hardy-Weinberg
  if (!isRunning) return ['What are the HW assumptions?', 'What do p² 2pq q² mean?', 'Suggest an experiment']
  const chips: string[] = []
  if (hasSelection) chips.push('Why is the recessive allele hard to eliminate?')
  if (smallPop) chips.push('Why does the small population drift so much?')
  chips.push('Which HW assumption is violated?')
  chips.push('What does it mean to be at equilibrium?')
  return chips.slice(0, 4)
}
