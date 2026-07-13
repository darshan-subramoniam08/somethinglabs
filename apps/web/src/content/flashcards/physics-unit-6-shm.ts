import type { BankFlashcard } from '../types'

export const PHYSICS_UNIT_6_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'phys-u6-fc-001',
    apUnit: 'physics-unit-6',
    simulationId: 'pendulum',
    front: 'Period of a simple pendulum, and what it depends on',
    back: 'T = 2π√(L/g). Depends only on length L and gravity g — NOT on the bob\'s mass or (for small angles) the amplitude. Longer pendulum → longer period.',
  },
  {
    id: 'phys-u6-fc-002',
    apUnit: 'physics-unit-6',
    simulationId: 'pendulum',
    front: 'Pendulum vs spring-mass oscillator: how does period depend on mass?',
    back: 'Spring-mass: T = 2π√(m/k) — heavier mass gives a longer period. Pendulum: T = 2π√(L/g) — mass-independent, because gravity\'s restoring force scales with mass and cancels. Both are SHM, but only the spring\'s period responds to mass.',
  },
  {
    id: 'phys-u6-fc-003',
    apUnit: 'physics-unit-6',
    simulationId: 'pendulum',
    front: 'Energy exchange in an undamped oscillator',
    back: 'Total mechanical energy is conserved and continuously trades between KE and PE. Pendulum: KE max at the bottom, PE max at the endpoints. Spring: KE max at equilibrium, PE max at full stretch/compression. E = ½kA² for a spring; for a pendulum E = mgL(1−cosθ_max).',
  },
  {
    id: 'phys-u6-fc-004',
    apUnit: 'physics-unit-6',
    simulationId: 'pendulum',
    front: 'Small-angle approximation and resonance',
    back: 'T = 2π√(L/g) assumes sinθ ≈ θ (small angles); at large amplitudes the true period is longer. Resonance: a driven oscillator\'s amplitude peaks when the drive frequency equals the natural frequency f₀ = √(g/L)/(2π).',
  },
]
