import type { BankFlashcard } from '../types'

export const PHYSICS_UNIT_2_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'phys-u2-fc-001',
    apUnit: 'physics-unit-2',
    simulationId: 'dynamics',
    front: 'Newton\'s three laws of motion',
    back: '1st (inertia): an object keeps its velocity unless a net force acts. 2nd: ΣF = ma (net force causes acceleration in the same direction). 3rd: forces come in equal-and-opposite pairs on two different objects.',
  },
  {
    id: 'phys-u2-fc-002',
    apUnit: 'physics-unit-2',
    simulationId: 'dynamics',
    front: 'How do you build a free-body diagram (FBD)?',
    back: 'Isolate one object and draw every force acting ON it as a vector from its center: weight (mg, always straight down), normal (perpendicular to the surface), applied force, friction (along the surface, opposing motion/tendency), and tension if attached. The vector sum is the net force, and ΣF = ma.',
  },
  {
    id: 'phys-u2-fc-003',
    apUnit: 'physics-unit-2',
    simulationId: 'dynamics',
    front: 'Static vs. kinetic friction',
    back: 'Static friction adjusts to prevent motion, up to a maximum f_s(max) = μₛN. Once the object slides, kinetic friction f_k = μₖN opposes the velocity. Because μₖ < μₛ, it takes more force to start something sliding than to keep it sliding.',
  },
  {
    id: 'phys-u2-fc-004',
    apUnit: 'physics-unit-2',
    simulationId: 'dynamics',
    front: 'Atwood machine and incline key results',
    back: 'Atwood (two masses over a pulley): a = (m₂−m₁)g/(m₁+m₂), tension T = 2m₁m₂g/(m₁+m₂). Incline of angle θ: normal N = mg·cosθ, gravity component along the slope = mg·sinθ, so a frictionless block accelerates at g·sinθ.',
  },
]
