import type { FrqPrompt } from '../types'

export const PHYSICS_UNIT_2_FRQS: FrqPrompt[] = [
  {
    id: 'phys-u2-frq-001',
    apUnit: 'physics-unit-2',
    simulationId: 'dynamics',
    prompt: 'A block of mass m is released from rest on an incline that makes angle θ with the horizontal. The coefficient of kinetic friction between the block and the incline is μₖ. (a) Draw and label a free-body diagram of the block. (b) Derive an expression for the normal force in terms of m, g, and θ. (c) Derive an expression for the block\'s acceleration down the incline in terms of g, θ, and μₖ. Justify each step.',
    rubricPoints: [
      'Free-body diagram shows exactly three forces: weight (mg straight down), normal force (perpendicular to the incline), and kinetic friction (up the incline, opposing motion)',
      'Chooses axes parallel and perpendicular to the incline surface',
      'Resolves gravity into components mg·sinθ (along incline) and mg·cosθ (perpendicular)',
      'Applies perpendicular equilibrium to get the normal force N = mg·cosθ',
      'Writes the along-incline equation ma = mg·sinθ − μₖN and substitutes N',
      'Arrives at a = g(sinθ − μₖcosθ) with clear justification',
    ],
    sampleResponse: '(a) Three forces act on the block: weight mg downward, the normal force N perpendicular to and out of the incline, and kinetic friction μₖN up the incline (opposing the downward slide). (b) Perpendicular to the incline the block does not accelerate, so N = mg·cosθ. (c) Along the incline: ma = mg·sinθ − μₖN = mg·sinθ − μₖmg·cosθ. Dividing by m gives a = g(sinθ − μₖcosθ), directed down the incline.',
  },
  {
    id: 'phys-u2-frq-002',
    apUnit: 'physics-unit-2',
    simulationId: 'dynamics',
    prompt: 'Two blocks of masses m₁ and m₂ (with m₂ > m₁) are connected by a light, inextensible string over an ideal, frictionless pulley (an Atwood machine). The system is released from rest. (a) Draw a free-body diagram for each block. (b) Write Newton\'s second law for each block. (c) Solve for the magnitude of the acceleration and the tension in the string, and explain what happens when m₁ = m₂.',
    rubricPoints: [
      'Free-body diagram for each block shows two forces: weight (mg down) and tension T (up)',
      'States the constraint that both blocks have the same acceleration magnitude a (connected by the string)',
      'Writes Newton\'s second law for the rising mass: T − m₁g = m₁a',
      'Writes Newton\'s second law for the falling mass: m₂g − T = m₂a',
      'Adds the equations to eliminate T and solves a = (m₂ − m₁)g/(m₁ + m₂), and finds T = 2m₁m₂g/(m₁ + m₂)',
      'Explains that when m₁ = m₂ the acceleration is zero (the system is in equilibrium) and T = m₁g',
    ],
    sampleResponse: '(a) Each block feels its weight (m₁g or m₂g) down and the string tension T up. (b) Taking up as positive for m₁ and down as positive for m₂ (same acceleration magnitude a): T − m₁g = m₁a and m₂g − T = m₂a. (c) Adding eliminates T: (m₂ − m₁)g = (m₁ + m₂)a, so a = (m₂ − m₁)g/(m₁ + m₂). Substituting back, T = 2m₁m₂g/(m₁ + m₂). If m₁ = m₂, then a = 0 and T = m₁g — the balanced masses hang in equilibrium.',
  },
]
