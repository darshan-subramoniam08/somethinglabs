import type { FrqPrompt } from '../types'

export const BIO_UNIT_5_FRQS: FrqPrompt[] = [
  {
    id: 'bio-u5-frq-001',
    apUnit: 'bio-unit-5',
    simulationId: 'genetics',
    prompt: 'In a population of 1000 organisms in Hardy-Weinberg equilibrium, a single gene has two alleles: dominant A and recessive a. 160 of the organisms show the recessive phenotype. (a) Calculate the frequency of the recessive allele (q) and the dominant allele (p), showing your work. (b) Calculate the expected number of homozygous dominant (AA) and heterozygous (Aa) individuals. (c) State the two Hardy-Weinberg equations you used and explain why the frequency of the recessive phenotype equals q².',
    rubricPoints: [
      'Recognizes that the recessive phenotype frequency equals q², so q² = 160/1000 = 0.16',
      'Correctly calculates q = √0.16 = 0.4',
      'Correctly calculates p = 1 − q = 0.6',
      'Calculates homozygous dominant AA = p²×1000 = 0.36×1000 = 360 individuals',
      'Calculates heterozygous Aa = 2pq×1000 = 0.48×1000 = 480 individuals',
      'States both equations (p + q = 1 and p² + 2pq + q² = 1) and explains that only aa (q²) shows the recessive phenotype because A is dominant',
    ],
    sampleResponse: '(a) The recessive phenotype is genotype aa = q², so q² = 160/1000 = 0.16 → q = √0.16 = 0.4, and p = 1 − 0.4 = 0.6. (b) AA = p²(1000) = 0.36(1000) = 360; Aa = 2pq(1000) = 2(0.6)(0.4)(1000) = 0.48(1000) = 480. (Check: 360 + 480 + 160 = 1000.) (c) I used p + q = 1 and p² + 2pq + q² = 1. Because A is completely dominant, only homozygous recessive individuals (aa) show the recessive phenotype, and their frequency is q² — which is why the observed recessive fraction lets us solve for q directly.',
  },
  {
    id: 'bio-u5-frq-002',
    apUnit: 'bio-unit-5',
    simulationId: 'genetics',
    prompt: 'A large population is initially in Hardy-Weinberg equilibrium for a gene with alleles A and a. A new environmental change makes homozygous recessive (aa) individuals less likely to survive and reproduce, while a nearby population begins sending migrants into it. (a) Identify which Hardy-Weinberg assumptions are now violated. (b) Predict the qualitative change in the recessive allele frequency q due to the selection against aa, and explain why q is not driven all the way to zero. (c) Explain how you could use allele-frequency data over several generations to conclude that the population is evolving.',
    rubricPoints: [
      'Identifies that natural selection (no-selection assumption) is violated by reduced fitness of aa',
      'Identifies that gene flow / migration (no-migration assumption) is violated by incoming migrants',
      'Predicts that selection against aa decreases the recessive allele frequency q over generations',
      'Explains that q is not eliminated because recessive alleles persist in heterozygotes (Aa), which show the dominant phenotype and escape selection',
      'States that a change in allele frequencies (p and q) across generations is the definition of evolution / departure from HW equilibrium',
      'Notes that migration can introduce or replenish alleles, potentially opposing the change caused by selection',
    ],
    sampleResponse: '(a) Two assumptions are violated: no natural selection (aa now has lower fitness) and no migration (migrants are entering, i.e. gene flow). (b) Selection against aa lowers the recessive allele frequency q generation by generation, but it cannot reach zero because a alleles carried by heterozygotes (Aa) look dominant and are not selected against — as q shrinks, most a alleles are hidden in carriers (2pq), so selection becomes inefficient. (c) If measured allele frequencies p and q change across successive generations rather than staying constant, the population is by definition evolving and no longer at Hardy-Weinberg equilibrium; migration could partly offset the selective decline by adding a alleles back into the population.',
  },
]
