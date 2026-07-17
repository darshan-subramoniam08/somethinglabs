import { computePunnett } from '../src/simulations/genetics/engine/punnett.ts'
import { BIO_UNIT_5_QUESTIONS } from '../src/content/questions/bio-unit-5-genetics.ts'
import { BIO_UNIT_5_FLASHCARDS } from '../src/content/flashcards/bio-unit-5-genetics.ts'
import { BIO_UNIT_5_FRQS } from '../src/content/frq/bio-unit-5-genetics.ts'

let fail = 0
const eq = (a: unknown, b: unknown, name: string) => {
  const ok = JSON.stringify(a) === JSON.stringify(b)
  if (!ok) { fail++; console.log(`FAIL ${name}\n  got ${JSON.stringify(a)}\n  exp ${JSON.stringify(b)}`) }
  else console.log(`OK   ${name}`)
}

console.log('=== PUNNETT COMBINATORICS ===')
const mono = computePunnett('Aa', 'Aa')
eq(mono.genotypeRatio, { AA: 1, Aa: 2, aa: 1 }, 'monohybrid Aa×Aa genotype 1:2:1')
eq(mono.phenotypeRatio, { dom: 3, rec: 1 }, 'monohybrid Aa×Aa phenotype 3:1')
eq(mono.totalCells, 4, 'monohybrid 4 cells')

const di = computePunnett('AaBb', 'AaBb')
eq(di.phenotypeRatio, { 'dom-dom': 9, 'dom-rec': 3, 'rec-dom': 3, 'rec-rec': 1 }, 'dihybrid AaBb×AaBb phenotype 9:3:3:1')
eq(di.totalCells, 16, 'dihybrid 16 cells')

// test cross AA × aa → all Aa (heterozygous), phenotype all dominant
const test = computePunnett('AA', 'aa')
eq(test.genotypeRatio, { Aa: 1 }, 'AA×aa all Aa')
eq(test.phenotypeRatio, { dom: 1 }, 'AA×aa all dominant')

console.log('\n=== HARDY-WEINBERG REFERENCE (content answers) ===')
// 16% recessive → q=0.4, p=0.6, 2pq=0.48, p²=0.36
const q = Math.sqrt(0.16), p = 1 - q
console.log(`q = √0.16 = ${q.toFixed(2)} | p = ${p.toFixed(2)} | 2pq = ${(2 * p * q).toFixed(2)} | p² = ${(p * p).toFixed(2)}`)
if (q.toFixed(2) !== '0.40' || (2 * p * q).toFixed(2) !== '0.48') fail++
// selection against aa (w_aa=0.5) at p=0.5 should raise p (deterministic, no drift)
const wbar = 0.25 * 1 + 0.5 * 1 + 0.25 * 0.5
const pNext = (0.25 * 1) / wbar + (0.5 * 1) / wbar / 2
console.log(`selection w(aa)=0.5, p:0.5 → p'=${pNext.toFixed(3)} (expect >0.5, q falls)`)
if (!(pNext > 0.5)) fail++

console.log('\n=== CONTENT (bio-unit-5) ===')
const b = BIO_UNIT_5_QUESTIONS.filter((x) => x.level === 'beginner').length
const ap = BIO_UNIT_5_QUESTIONS.filter((x) => x.level === 'ap').length
const en = BIO_UNIT_5_QUESTIONS.filter((x) => x.level === 'engineering').length
console.log(`questions ${BIO_UNIT_5_QUESTIONS.length} (b${b}/ap${ap}/eng${en}) | flashcards ${BIO_UNIT_5_FLASHCARDS.length} | frqs ${BIO_UNIT_5_FRQS.length}`)
const cok = BIO_UNIT_5_QUESTIONS.length >= 8 && b > 0 && ap > 0 && en > 0 && BIO_UNIT_5_FLASHCARDS.length >= 4 && BIO_UNIT_5_FRQS.length >= 2
const iok = BIO_UNIT_5_QUESTIONS.every((x) => x.correctIndex >= 0 && x.correctIndex < x.options.length && x.simulationId === 'genetics')
// at least one FRQ has a numeric rubric (references numbers)
const numericFrq = BIO_UNIT_5_FRQS.some((f) => f.rubricPoints.some((r) => /0\.\d|\d{2,}|√/.test(r)))
console.log('minimums+ids OK:', cok && iok, '| has numeric HW FRQ rubric:', numericFrq)
if (!cok || !iok || !numericFrq) fail++

console.log('\nRESULT:', fail === 0 ? 'ALL GENETICS CHECKS PASS' : fail + ' FAILURE(S)')
process.exit(fail ? 1 : 0)
