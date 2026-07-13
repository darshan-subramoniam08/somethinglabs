import type { BankFlashcard } from '../types'

export const PHYSICS_UNIT_7_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'phys-u7-fc-001',
    apUnit: 'physics-unit-7',
    simulationId: 'rotational-dynamics',
    front: 'What is torque, and what does it depend on?',
    back: 'Torque (τ) is the rotational analogue of force — it causes angular acceleration. τ = rF·sin(θ), where r is the distance from the pivot, F is the force, and θ is the angle between them. Maximum torque occurs when force is applied perpendicular to the lever arm.',
  },
  {
    id: 'phys-u7-fc-002',
    apUnit: 'physics-unit-7',
    simulationId: 'rotational-dynamics',
    front: 'Moment of inertia formulas for a disk, ring, and rod (about center)',
    back: 'Solid disk/cylinder: I = ½MR². Hollow ring/hoop: I = MR². Uniform rod about its center: I = (1/12)ML². The further mass sits from the axis, the larger I becomes.',
  },
  {
    id: 'phys-u7-fc-003',
    apUnit: 'physics-unit-7',
    simulationId: 'rotational-dynamics',
    front: 'Newton\'s second law for rotation, and conservation of angular momentum',
    back: 'τ_net = Iα (rotational analogue of F = ma). Angular momentum L = Iω is conserved when net external torque is zero. This is why a skater spins faster when pulling arms in (smaller I → larger ω).',
  },
  {
    id: 'phys-u7-fc-004',
    apUnit: 'physics-unit-7',
    simulationId: 'rotational-dynamics',
    front: 'Rolling without slipping: energy split and the condition v = ωR',
    back: 'Rolling combines translation and rotation with the constraint v = ωR. Total KE = ½Mv² + ½Iω². For a solid disk, 2/3 of KE is translational and 1/3 is rotational, so it out-rolls a ring (which splits energy 1/2 and 1/2) down an incline.',
  },
]
