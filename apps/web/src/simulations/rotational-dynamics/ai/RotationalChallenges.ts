import type { ExperimentChallenge } from '@/types/ai'

// Curated guided investigations for Rotational Dynamics Lab.
// Domain-specific — the generic ExperimentChallenge type is shared platform infrastructure.

export const ROTATIONAL_CHALLENGES: ExperimentChallenge[] = [
  {
    id: 'lever-effect',
    title: 'The Lever Effect',
    concept: 'torque',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'You know that applying force makes things spin. But WHERE you apply it matters enormously. This experiment will reveal the relationship between force position and rotational effect.',
    predictionPrompt:
      'Set the Force Radius to 0.1 m (close to center). Run for 3 seconds and note the final ω. Then reset and set Force Radius to 0.5 m (same force). Predict: how much faster or slower will the disk spin?',
    predictionOptions: [
      'About the same speed',
      '2–3× faster at larger radius',
      '5× faster at larger radius',
      'Slower at larger radius',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'How does the final ω compare between the two force radii?',
      'Watch the Torque readout — what happens to τ when you move the force outward?',
      'Does the slope of the ω graph change? What does that slope represent?',
    ],
    reflectionPrompt:
      'You applied the SAME force at two different distances. Why did the disk spin at different rates? What does this tell you about what actually drives rotation?',
    aiExplanation: {
      beginner:
        'Torque = Force × Radius. By doubling the radius (0.1 → 0.2 m), you doubled the torque, doubling the angular acceleration and final angular velocity. This is the lever principle — the same force at greater distance does more rotational work.',
      ap: 'τ = r × F. At r = 0.1 m: τ = 0.1 × 2 = 0.2 N·m → α = 0.2/I. At r = 0.5 m: τ = 0.5 × 2 = 1.0 N·m → α = 1.0/I. α scales linearly with force radius, so ω after time t: ω = αt = (r·F/I)·t scales linearly with r.',
      engineering:
        'The angular impulse = τ·Δt = r·F·Δt determines ΔL = Δ(Iω). For fixed I and Δt: Δω = r·F·Δt/I. This scales linearly with force radius. Note: the moment of inertia I did not change (we only changed force application point, not the disk geometry). Verify: check the I readout stayed constant throughout both runs.',
    },
  },

  {
    id: 'disk-vs-ring',
    title: 'Disk vs Ring: Mass Distribution',
    concept: 'moment-of-inertia',
    modes: ['ap', 'engineering'],
    intro:
      'Two objects can have the same mass and size but wildly different resistance to spinning. This experiment explores how mass distribution — not just total mass — controls rotational dynamics.',
    predictionPrompt:
      'The disk is set to a solid disk with M = 1 kg, R = 0.5 m. Run for 5 seconds and note final ω. Then reset, switch to Ring geometry (same M and R). Predict: will the ring reach the same ω, higher ω, or lower ω after 5 seconds?',
    predictionOptions: [
      'Same ω (mass and radius are identical)',
      'Higher ω (ring has less material)',
      'Lower ω (ring has higher moment of inertia)',
      'Lower ω only if friction is enabled',
    ],
    predictionCorrectIndex: 2,
    observationPrompts: [
      'Compare the I (moment of inertia) readout for disk vs ring. What is the ratio?',
      'Compare the ω vs t graph slopes. What does the slope ratio equal?',
      'The angular momentum L = Iω — is L the same after 5 seconds for both?',
    ],
    reflectionPrompt:
      'The disk and ring have identical mass and radius, but spin at different rates. What physical property causes this? Why does it matter where the mass is located?',
    aiExplanation: {
      ap: 'I_disk = ½MR² = 0.125 kg·m². I_ring = MR² = 0.25 kg·m². The ring has 2× the inertia, so α_ring = ½α_disk for the same torque. After 5 seconds: ω_ring = ½ω_disk. Angular momentum L = Iω is the same for both after the same impulse (τ·Δt), but ω differs.',
      engineering:
        'The ratio I_ring/I_disk = 2 comes from ∫r²dm. For the disk, inner mass contributes less (small r²); for the ring, all mass is at r = R (maximum r²). This is directly measurable: check the I readout panel. Note also that KE = ½Iω² = ½·(Iω)·ω = ½Lω. Same L, but lower ω for the ring means lower KE after the same impulse. Work done = τ·Δθ, and the ring traverses fewer radians.',
    },
  },

  {
    id: 'friction-decay',
    title: 'Friction and Energy Dissipation',
    concept: 'friction',
    modes: ['ap', 'engineering'],
    intro:
      'In real mechanical systems, energy is never perfectly conserved. Friction converts kinetic energy to heat. This experiment investigates the shape of angular velocity decay under Coulomb friction.',
    predictionPrompt:
      'Spin the disk up to ω ≈ 10 rad/s with F = 5 N. Then set the Applied Force to 0 and enable friction (μ = 0.3). Predict the shape of the ω vs t curve: will it decay exponentially, linearly, or in some other way?',
    predictionOptions: [
      'Exponentially (like radioactive decay)',
      'Linearly (constant rate of decrease)',
      'Instantly to zero',
      'It will oscillate before stopping',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Watch the ω vs t graph after removing force. Is the slope constant?',
      'Check the τ_friction readout. Does it change as ω decreases?',
      'How does the KE curve compare to the ω curve in shape?',
    ],
    reflectionPrompt:
      'Compare the Coulomb friction decay you observed to exponential decay (which you might have predicted). What is the key difference? What would produce exponential decay instead?',
    aiExplanation: {
      ap: 'Coulomb (dry) friction torque: τ_f = −μmgR·sign(ω) = CONSTANT magnitude. With τ_applied = 0: α = −τ_f/I = const → ω(t) = ω₀ − (τ_f/I)·t. Linear decay, not exponential. The disk reaches exactly ω = 0 in finite time t_stop = ω₀·I/τ_f. Exponential decay would require viscous friction: τ_viscous = −c·ω, giving ω(t) = ω₀·exp(−c/I·t).',
      engineering:
        'Coulomb model: τ_f = −μmgR·sign(ω). For μ = 0.3, m = 1 kg, g = 9.8 m/s², R = 0.5 m: τ_f = 1.47 N·m. Deceleration: α = 1.47/I. Linear ω decay terminates at ω = 0. Note the sign() discontinuity — the integrator handles this via the conditional model. Real bearings combine Coulomb + viscous + Stribeck friction, producing a more complex (but roughly exponential) decay.',
    },
  },

  {
    id: 'newton-second-law',
    title: "Newton's Second Law for Rotation",
    concept: 'alpha',
    modes: ['beginner', 'ap'],
    intro:
      'You know F = ma for linear motion. Rotation has its own version: τ = Iα. This experiment verifies this relationship quantitatively by measuring how changing mass and applied torque affect angular acceleration.',
    predictionPrompt:
      'With M = 1 kg, F = 2 N, forceRadius = 0.5 m: τ = 1 N·m. The ω graph rises at a constant slope = α. Now double the mass to M = 2 kg. Predict how the slope of the ω graph changes.',
    predictionOptions: [
      'Same slope (mass doesn\'t change rotation)',
      'Slope doubles (more mass = more acceleration)',
      'Slope halves (more mass = more inertia = less acceleration)',
      'Slope quadruples',
    ],
    predictionCorrectIndex: 2,
    observationPrompts: [
      'What is the slope of the ω graph before and after doubling mass?',
      'Check the α readout in the equations panel. What is the ratio?',
      'Does the torque change when you change mass? Why or why not?',
    ],
    reflectionPrompt:
      'You doubled the mass and the angular acceleration halved. What does this confirm about the relationship τ = Iα? Why does mass matter for rotation but not for the torque?',
    aiExplanation: {
      beginner:
        'Doubling the mass doubles the moment of inertia (I = ½MR²). The torque τ = r × F didn\'t change — force and radius are the same. So α = τ/I halved: τ/(2I) = ½(τ/I). More mass means the disk "resists" spinning more, just like heavier cars need more force to accelerate.',
      ap: 'α = τ/I = (r·F)/(½MR²). Doubling M: α_new = τ/(2·½MR²) = α_old/2. Slope of ω(t) = α, so it halves. This directly verifies Στ = Iα. Note: torque is independent of mass — it depends only on force and where it\'s applied.',
    },
  },
]

// Quick-access suggestion chips based on current simulation state.
// Returns 3-4 context-aware question strings for the AI panel chips.
export function generateContextChips(
  omega: number,
  alpha: number,
  frictionEnabled: boolean,
  geometry: string,
  isRunning: boolean,
): string[] {
  const chips: string[] = []

  if (!isRunning) {
    chips.push('What will happen when I press play?')
    chips.push('What is torque?')
    chips.push('Suggest an experiment')
    return chips
  }

  if (Math.abs(alpha) > 0.1 && Math.abs(omega) > 0.1) {
    chips.push('Why is ω increasing?')
  } else if (Math.abs(omega) > 0.5 && Math.abs(alpha) < 0.05) {
    chips.push('Why is ω constant now?')
  }

  if (frictionEnabled) {
    chips.push('Why is energy being lost?')
  } else {
    chips.push('What is moment of inertia?')
  }

  if (geometry === 'ring') {
    chips.push('Why does a ring spin slower?')
  } else if (geometry === 'rod') {
    chips.push('How is a rod different from a disk?')
  } else {
    chips.push('What is angular momentum?')
  }

  chips.push('Suggest an experiment')
  return chips.slice(0, 4)
}
