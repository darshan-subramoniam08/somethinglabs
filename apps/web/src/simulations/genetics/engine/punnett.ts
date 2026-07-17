import type { PunnettResult } from './GeneticsTypes'

// Split a genotype string into gene pairs: 'AaBb' → ['Aa', 'Bb']
function genePairs(g: string): string[] {
  const pairs: string[] = []
  for (let i = 0; i < g.length; i += 2) pairs.push(g.slice(i, i + 2))
  return pairs
}

// All gametes for a genotype: one allele from each gene pair (cartesian product).
// 'AaBb' → ['AB','Ab','aB','ab']
export function gametes(g: string): string[] {
  const pairs = genePairs(g)
  let result = ['']
  for (const pair of pairs) {
    const next: string[] = []
    for (const r of result) for (const allele of [pair[0], pair[1]]) next.push(r + allele)
    result = next
  }
  return result
}

// Order two alleles of one gene canonically: dominant (uppercase) first.
function orderPair(a: string, b: string): string {
  const au = a === a.toUpperCase()
  const bu = b === b.toUpperCase()
  if (au && !bu) return a + b
  if (!au && bu) return b + a
  return a <= b ? a + b : b + a
}

// Combine two gametes gene-by-gene into a canonical offspring genotype.
// 'AB' + 'ab' → 'AaBb'
export function combine(g1: string, g2: string): string {
  let out = ''
  for (let i = 0; i < g1.length; i++) out += orderPair(g1[i], g2[i])
  return out
}

// Normalize a student-typed genotype for comparison: reorder each gene pair
// (dominant first) and strip whitespace, so 'aA' matches 'Aa'.
export function canonicalize(g: string): string {
  const clean = g.replace(/\s/g, '')
  let out = ''
  for (let i = 0; i < clean.length; i += 2) out += orderPair(clean[i] ?? '', clean[i + 1] ?? '')
  return out
}

// Phenotype key: 'dom' if a gene has ≥1 dominant allele, else 'rec', joined per gene.
export function phenotype(genotype: string): string {
  return genePairs(genotype)
    .map((p) => (p[0] === p[0].toUpperCase() || p[1] === p[1].toUpperCase()) ? 'dom' : 'rec')
    .join('-')
}

// Reduce a count map to smallest-integer ratio (e.g. {AA:4,Aa:8,aa:4} → 1:2:1).
function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b) }
export function toRatio(counts: Record<string, number>): Record<string, number> {
  const vals = Object.values(counts).filter((v) => v > 0)
  if (vals.length === 0) return counts
  const g = vals.reduce((acc, v) => gcd(acc, v))
  const out: Record<string, number> = {}
  for (const [k, v] of Object.entries(counts)) if (v > 0) out[k] = v / g
  return out
}

// Full deterministic Punnett computation for a cross.
export function computePunnett(parent1: string, parent2: string): PunnettResult {
  const g1 = gametes(parent1)
  const g2 = gametes(parent2)
  const grid: string[][] = g1.map((a) => g2.map((b) => combine(a, b)))

  const genoCounts: Record<string, number> = {}
  const phenoCounts: Record<string, number> = {}
  for (const row of grid) {
    for (const geno of row) {
      genoCounts[geno] = (genoCounts[geno] ?? 0) + 1
      const ph = phenotype(geno)
      phenoCounts[ph] = (phenoCounts[ph] ?? 0) + 1
    }
  }

  return {
    gametes1: g1,
    gametes2: g2,
    grid,
    genotypeRatio: toRatio(genoCounts),
    phenotypeRatio: toRatio(phenoCounts),
    totalCells: g1.length * g2.length,
  }
}
