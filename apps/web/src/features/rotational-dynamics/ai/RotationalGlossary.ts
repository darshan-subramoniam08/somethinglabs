import type { ConceptGlossaryEntry } from '@/types/ai'

// Physics quantity glossary for the Rotational Dynamics Lab.
// Keyed by the symbol as it appears in the equation panel.

export const ROTATIONAL_GLOSSARY: Record<string, ConceptGlossaryEntry> = {
  I: {
    symbol: 'I',
    name: 'Moment of Inertia',
    definition: 'The rotational analogue of mass — measures resistance to angular acceleration.',
    equation: 'I = Σ mᵢrᵢ²',
    intuition: 'Mass far from the axis contributes more than mass near it. A ring (all mass at rim) is harder to spin than a disk (mass spread out).',
    relatedConcepts: ['α', 'τ', 'L'],
    color: '#8b5cf6',
  },
  τ: {
    symbol: 'τ',
    name: 'Torque',
    definition: 'The rotational equivalent of force — causes angular acceleration.',
    equation: 'τ = r × F',
    intuition: 'Push a door near the hinge vs. near the edge — same force, very different result. The lever arm (r) amplifies the rotational effect.',
    relatedConcepts: ['I', 'α', 'F'],
    color: '#f59e0b',
  },
  α: {
    symbol: 'α',
    name: 'Angular Acceleration',
    definition: 'Rate of change of angular velocity — how quickly the spin speed changes.',
    equation: 'α = τ_net / I',
    intuition: 'Just as F = ma for linear motion, τ = Iα for rotation. More torque → faster spin-up. More inertia → slower spin-up.',
    relatedConcepts: ['τ', 'I', 'ω'],
    color: '#ef4444',
  },
  ω: {
    symbol: 'ω',
    name: 'Angular Velocity',
    definition: 'How fast the object is rotating, measured in radians per second.',
    equation: 'ω = dθ/dt',
    intuition: 'One full revolution = 2π ≈ 6.28 rad. So ω = 1 rad/s is about 9.5 RPM. It builds up as long as there is a net torque.',
    relatedConcepts: ['α', 'θ', 'L'],
    color: '#22d3ee',
  },
  L: {
    symbol: 'L',
    name: 'Angular Momentum',
    definition: 'Measure of rotational "persistence" — how strongly an object resists changes to its spin.',
    equation: 'L = I·ω',
    intuition: 'A spinning gyroscope is very hard to tilt — it has large angular momentum. L is conserved when no external torque acts (Newton\'s 1st law for rotation).',
    relatedConcepts: ['I', 'ω', 'τ'],
    color: '#8b5cf6',
  },
  KE: {
    symbol: 'KE',
    name: 'Rotational Kinetic Energy',
    definition: 'Energy stored in the spinning motion of the object.',
    equation: 'KE = ½Iω²',
    intuition: 'Like a spinning flywheel storing energy. Faster spin AND heavier/wider object = more energy. Friction converts this energy to heat.',
    relatedConcepts: ['I', 'ω', 'τ_f'],
    color: '#10b981',
  },
  'τ_f': {
    symbol: 'τ_f',
    name: 'Friction Torque',
    definition: 'Braking torque from bearing/surface friction — always opposes the direction of spin.',
    equation: 'τ_f = −μmgR·sign(ω)',
    intuition: 'Unlike viscous drag, Coulomb friction is constant regardless of spin speed. The disk decelerates at a constant rate — the ω graph falls as a straight line to zero.',
    relatedConcepts: ['τ', 'ω', 'KE'],
    color: '#ef4444',
  },
}
