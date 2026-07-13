import type { BankFlashcard } from '../types'

export const PHYSICS_UNIT_1_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'phys-u1-fc-001',
    apUnit: 'physics-unit-1',
    simulationId: 'projectile-motion',
    front: 'Why are horizontal and vertical projectile motion analyzed separately?',
    back: 'They are independent: gravity acts only vertically, so vertical motion is uniformly accelerated (a = −g) while horizontal motion is constant-velocity (a = 0). The only quantity they share is time. This is why a dropped ball and a horizontally-thrown ball hit the ground simultaneously.',
  },
  {
    id: 'phys-u1-fc-002',
    apUnit: 'physics-unit-1',
    simulationId: 'projectile-motion',
    front: 'Key projectile equations for a launch at speed v₀ and angle θ (level ground)',
    back: 'x = v₀cosθ·t; y = v₀sinθ·t − ½gt². Time of flight = 2v₀sinθ/g. Max height H = v₀²sin²θ/(2g). Range R = v₀²sin(2θ)/g, maximized at θ = 45°.',
  },
  {
    id: 'phys-u1-fc-003',
    apUnit: 'physics-unit-1',
    simulationId: 'projectile-motion',
    front: 'What is the velocity of a projectile at the top of its arc?',
    back: 'The vertical component is zero (it stops rising), but the horizontal component equals v₀cosθ and is unchanged. So the speed at the top is v₀cosθ, directed horizontally — never zero unless launched straight up.',
  },
  {
    id: 'phys-u1-fc-004',
    apUnit: 'physics-unit-1',
    simulationId: 'projectile-motion',
    front: 'How does air resistance change the ideal (no-drag) projectile picture?',
    back: 'Drag F = ½ρC_dAv² opposes velocity and grows with speed. It shortens the range, lowers the peak, makes the descent steeper than the ascent (asymmetric arc), and shifts the optimal range angle below 45°.',
  },
]
