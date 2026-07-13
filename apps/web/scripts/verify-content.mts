import { PHYSICS_UNIT_1_QUESTIONS } from '../src/content/questions/physics-unit-1-kinematics.ts'
import { PHYSICS_UNIT_6_QUESTIONS } from '../src/content/questions/physics-unit-6-shm.ts'
import { PHYSICS_UNIT_7_QUESTIONS } from '../src/content/questions/physics-unit-7-rotation.ts'
import { BIO_UNIT_2_QUESTIONS } from '../src/content/questions/bio-unit-2-cell-transport.ts'
import { BIO_UNIT_3_QUESTIONS } from '../src/content/questions/bio-unit-3-cellular-energetics.ts'
import { BIO_UNIT_8_QUESTIONS } from '../src/content/questions/bio-unit-8-ecology.ts'
import { PHYSICS_UNIT_1_FLASHCARDS } from '../src/content/flashcards/physics-unit-1-kinematics.ts'
import { PHYSICS_UNIT_6_FLASHCARDS } from '../src/content/flashcards/physics-unit-6-shm.ts'
import { PHYSICS_UNIT_7_FLASHCARDS } from '../src/content/flashcards/physics-unit-7-rotation.ts'
import { BIO_UNIT_2_FLASHCARDS } from '../src/content/flashcards/bio-unit-2-cell-transport.ts'
import { BIO_UNIT_3_FLASHCARDS } from '../src/content/flashcards/bio-unit-3-cellular-energetics.ts'
import { BIO_UNIT_8_FLASHCARDS } from '../src/content/flashcards/bio-unit-8-ecology.ts'
import { PHYSICS_UNIT_1_FRQS } from '../src/content/frq/physics-unit-1-kinematics.ts'
import { PHYSICS_UNIT_6_FRQS } from '../src/content/frq/physics-unit-6-shm.ts'
import { PHYSICS_UNIT_7_FRQS } from '../src/content/frq/physics-unit-7-rotation.ts'
import { BIO_UNIT_2_FRQS } from '../src/content/frq/bio-unit-2-cell-transport.ts'
import { BIO_UNIT_3_FRQS } from '../src/content/frq/bio-unit-3-cellular-energetics.ts'
import { BIO_UNIT_8_FRQS } from '../src/content/frq/bio-unit-8-ecology.ts'

const Q = [PHYSICS_UNIT_1_QUESTIONS, PHYSICS_UNIT_6_QUESTIONS, PHYSICS_UNIT_7_QUESTIONS, BIO_UNIT_2_QUESTIONS, BIO_UNIT_3_QUESTIONS, BIO_UNIT_8_QUESTIONS].flat()
const F = [PHYSICS_UNIT_1_FLASHCARDS, PHYSICS_UNIT_6_FLASHCARDS, PHYSICS_UNIT_7_FLASHCARDS, BIO_UNIT_2_FLASHCARDS, BIO_UNIT_3_FLASHCARDS, BIO_UNIT_8_FLASHCARDS].flat()
const R = [PHYSICS_UNIT_1_FRQS, PHYSICS_UNIT_6_FRQS, PHYSICS_UNIT_7_FRQS, BIO_UNIT_2_FRQS, BIO_UNIT_3_FRQS, BIO_UNIT_8_FRQS].flat()

const REGISTERED = new Set(['rotational-dynamics', 'diffusion-osmosis', 'population-dynamics', 'enzyme-kinetics', 'projectile-motion', 'pendulum'])
const UNITS = ['physics-unit-1', 'physics-unit-6', 'physics-unit-7', 'bio-unit-2', 'bio-unit-3', 'bio-unit-8']
let problems = 0

const ids = [...Q, ...F, ...R].map((x) => x.id)
const dupes = ids.filter((id, i) => ids.indexOf(id) !== i)
console.log('total items:', ids.length, '| unique:', new Set(ids).size, dupes.length ? 'DUP: ' + dupes : '(no dupes)')
if (dupes.length) problems++

for (const x of [...Q, ...F, ...R]) {
  if (x.simulationId && !REGISTERED.has(x.simulationId)) { console.log('BAD simId:', x.id, x.simulationId); problems++ }
}
for (const q of Q) {
  if (!Array.isArray(q.options) || q.options.length < 2) { console.log('BAD options:', q.id); problems++ }
  if (q.correctIndex < 0 || q.correctIndex >= q.options.length) { console.log('BAD correctIndex:', q.id); problems++ }
  if (!['beginner', 'ap', 'engineering'].includes(q.level)) { console.log('BAD level:', q.id); problems++ }
}

console.log('\nunit                | Q(b/ap/eng) | FC | FRQ')
for (const u of UNITS) {
  const qs = Q.filter((q) => q.apUnit === u), fc = F.filter((c) => c.apUnit === u), fr = R.filter((f) => f.apUnit === u)
  const b = qs.filter((q) => q.level === 'beginner').length, a = qs.filter((q) => q.level === 'ap').length, e = qs.filter((q) => q.level === 'engineering').length
  const ok = qs.length >= 8 && b > 0 && a > 0 && e > 0 && fc.length >= 4 && fr.length >= 2
  console.log(u.padEnd(19), '|', `${qs.length}(${b}/${a}/${e})`.padEnd(11), '|', String(fc.length).padEnd(2), '|', fr.length, ok ? '✓' : '✗ FAIL')
  if (!ok) problems++
  for (const f of fr) if (!Array.isArray(f.rubricPoints) || f.rubricPoints.length < 3) { console.log('  thin rubric:', f.id); problems++ }
}
console.log('\nRESULT:', problems === 0 ? 'ALL CHECKS PASS' : problems + ' PROBLEM(S)')
process.exit(problems ? 1 : 0)
