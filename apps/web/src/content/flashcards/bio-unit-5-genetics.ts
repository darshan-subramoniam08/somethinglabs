import type { BankFlashcard } from '../types'

export const BIO_UNIT_5_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'bio-u5-fc-001',
    apUnit: 'bio-unit-5',
    simulationId: 'genetics',
    front: 'Genotype vs phenotype; homozygous vs heterozygous',
    back: 'Genotype = the alleles present (AA, Aa, aa); phenotype = the observable trait. Homozygous = two identical alleles (AA or aa); heterozygous = two different alleles (Aa). With complete dominance, AA and Aa share a phenotype.',
  },
  {
    id: 'bio-u5-fc-002',
    apUnit: 'bio-unit-5',
    simulationId: 'genetics',
    front: 'Mendelian cross ratios',
    back: 'Monohybrid Aa × Aa → genotype 1 AA : 2 Aa : 1 aa, phenotype 3 dominant : 1 recessive. Dihybrid AaBb × AaBb (independent assortment) → phenotype 9 : 3 : 3 : 1.',
  },
  {
    id: 'bio-u5-fc-003',
    apUnit: 'bio-unit-5',
    simulationId: 'genetics',
    front: 'Hardy-Weinberg equations',
    back: 'Allele frequencies: p + q = 1. Genotype frequencies: p² (AA) + 2pq (Aa) + q² (aa) = 1. Since the recessive phenotype = q², you can find q = √(fraction recessive), then p = 1 − q, then 2pq for carriers.',
  },
  {
    id: 'bio-u5-fc-004',
    apUnit: 'bio-unit-5',
    simulationId: 'genetics',
    front: 'The five Hardy-Weinberg assumptions',
    back: 'A population stays at equilibrium (p, q constant) only if: (1) no natural selection, (2) no mutation, (3) no gene flow/migration, (4) very large (ideally infinite) population — no drift, and (5) random mating. Violating any one causes allele frequencies to change (evolution).',
  },
]
