import { PHYSICS_UNIT_2_QUESTIONS } from '../src/content/questions/physics-unit-2-dynamics.ts'
import { PHYSICS_UNIT_2_FLASHCARDS } from '../src/content/flashcards/physics-unit-2-dynamics.ts'
import { PHYSICS_UNIT_2_FRQS } from '../src/content/frq/physics-unit-2-dynamics.ts'

let fail = 0

console.log('=== CONTENT BANK (physics-unit-2) ===')
const b = PHYSICS_UNIT_2_QUESTIONS.filter((q) => q.level === 'beginner').length
const ap = PHYSICS_UNIT_2_QUESTIONS.filter((q) => q.level === 'ap').length
const eng = PHYSICS_UNIT_2_QUESTIONS.filter((q) => q.level === 'engineering').length
console.log(`questions: ${PHYSICS_UNIT_2_QUESTIONS.length} (b${b}/ap${ap}/eng${eng}) | flashcards: ${PHYSICS_UNIT_2_FLASHCARDS.length} | frqs: ${PHYSICS_UNIT_2_FRQS.length}`)
const contentOk = PHYSICS_UNIT_2_QUESTIONS.length >= 8 && b > 0 && ap > 0 && eng > 0 && PHYSICS_UNIT_2_FLASHCARDS.length >= 4 && PHYSICS_UNIT_2_FRQS.length >= 2
const idsOk = PHYSICS_UNIT_2_QUESTIONS.every((q) => q.correctIndex >= 0 && q.correctIndex < q.options.length && q.simulationId === 'dynamics')
if (!contentOk || !idsOk) fail++
console.log('content minimums + valid correctIndex/simId:', contentOk && idsOk ? 'OK' : 'FAIL')

// No duplicate IDs within the unit
const allIds = [...PHYSICS_UNIT_2_QUESTIONS, ...PHYSICS_UNIT_2_FLASHCARDS, ...PHYSICS_UNIT_2_FRQS].map((x) => x.id)
const dupes = allIds.filter((id, i) => allIds.indexOf(id) !== i)
console.log('unit-2 unique ids:', dupes.length ? 'DUP ' + dupes.join(',') : 'OK (' + allIds.length + ')')
if (dupes.length) fail++

// Reference physics (the values the engine should reproduce; checked live in the browser too)
console.log('\n=== REFERENCE PHYSICS (expected engine values) ===')
const g = 9.8
console.log('frictionless F=10,m=2  a=F/m =', (10 / 2).toFixed(2), 'm/s²')
console.log('double mass m=4        a =', (10 / 4).toFixed(2), 'm/s²')
console.log('static: maxStatic μsmg = 0.5*10*9.8 =', (0.5 * 10 * g).toFixed(1), 'N (>40N applied → no motion)')
console.log('kinetic F=60,μk=0.3    a=(60-μk·mg)/m =', ((60 - 0.3 * 10 * g) / 10).toFixed(2), 'm/s²')
console.log('incline 30° frictionless a=g·sin30 =', (g * Math.sin(30 * Math.PI / 180)).toFixed(2), 'm/s²')
console.log('atwood m1=2,m2=4       a=(m2-m1)g/(m1+m2) =', ((4 - 2) * g / 6).toFixed(3), 'm/s²')

console.log('\nRESULT:', fail === 0 ? 'CONTENT CHECKS PASS' : fail + ' FAILURE(S)')
process.exit(fail ? 1 : 0)
