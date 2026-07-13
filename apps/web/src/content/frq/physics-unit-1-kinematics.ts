import type { FrqPrompt } from '../types'

export const PHYSICS_UNIT_1_FRQS: FrqPrompt[] = [
  {
    id: 'phys-u1-frq-001',
    apUnit: 'physics-unit-1',
    simulationId: 'projectile-motion',
    prompt: 'A ball is launched from ground level with initial speed v₀ at angle θ above the horizontal. Neglect air resistance. (a) Derive an expression for the time the ball spends in the air before returning to the ground. (b) Derive an expression for the maximum height reached. (c) Derive an expression for the horizontal range, and state the angle that maximizes it. Justify each step with reference to the independence of horizontal and vertical motion.',
    rubricPoints: [
      'Resolves the initial velocity into components vₓ = v₀cosθ and v_y = v₀sinθ',
      'Uses vertical kinematics with a = −g and correctly finds time of flight t = 2v₀sinθ/g',
      'Derives maximum height H = v₀²sin²θ/(2g) (e.g. from v_y² = v₀y² − 2gH at the peak where v_y = 0)',
      'Combines horizontal (constant-velocity) motion with the time of flight to get R = v₀²sin(2θ)/g',
      'States that R is maximized at θ = 45° because sin(2θ) = 1 there',
      'Explicitly justifies treating x and y motion independently (gravity acts only vertically; they share only the time variable)',
    ],
    sampleResponse: '(a) v_y = v₀sinθ; with a = −g, the ball returns to y = 0 when t = 2v₀sinθ/g. (b) At the peak v_y = 0, so 0 = (v₀sinθ)² − 2gH → H = v₀²sin²θ/(2g). (c) Horizontally, vₓ = v₀cosθ is constant, so R = vₓ·t = v₀cosθ·(2v₀sinθ/g) = v₀²sin(2θ)/g, maximized at θ = 45°. The two axes are independent because gravity has no horizontal component; time is the only shared variable.',
  },
  {
    id: 'phys-u1-frq-002',
    apUnit: 'physics-unit-1',
    simulationId: 'projectile-motion',
    prompt: 'A stone is thrown horizontally with speed v₀ from the top of a cliff of height h. (a) Derive an expression for the time it takes to reach the ground, and explain why this time does not depend on v₀. (b) Derive an expression for the horizontal distance from the base of the cliff where it lands. (c) A second stone is simply dropped (not thrown) from the same cliff at the same instant. Compare when the two stones land and justify your answer.',
    rubricPoints: [
      'Recognizes the initial vertical velocity is zero and uses h = ½gt² for the vertical drop',
      'Derives time to land t = √(2h/g) and states it depends only on h and g',
      'Explains that horizontal launch speed does not affect fall time because horizontal and vertical motions are independent',
      'Derives horizontal landing distance x = v₀√(2h/g)',
      'Concludes both stones land at the same time',
      'Justifies the simultaneous landing by the independence of the axes — both stones have zero initial vertical velocity and identical vertical acceleration',
    ],
    sampleResponse: '(a) Vertically the stone starts with v_y = 0, so h = ½gt² → t = √(2h/g); v₀ is horizontal and has no effect on vertical fall. (b) Horizontally x = v₀t = v₀√(2h/g). (c) The dropped stone also has v_y = 0 initially and the same g, so it also lands at t = √(2h/g) — the two land simultaneously, differing only in horizontal position. This demonstrates the independence of horizontal and vertical motion.',
  },
]
