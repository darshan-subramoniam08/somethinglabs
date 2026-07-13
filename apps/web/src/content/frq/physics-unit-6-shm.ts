import type { FrqPrompt } from '../types'

export const PHYSICS_UNIT_6_FRQS: FrqPrompt[] = [
  {
    id: 'phys-u6-frq-001',
    apUnit: 'physics-unit-6',
    simulationId: 'pendulum',
    prompt: 'A simple pendulum of length L has a bob of mass m displaced by a small angle θ from vertical. (a) Show that, for small angles, the restoring force is proportional to the displacement, so the motion is simple harmonic. (b) Derive the period T in terms of L and g. (c) Explain why the period is independent of the bob\'s mass, and state one limitation of the small-angle result.',
    rubricPoints: [
      'Identifies the tangential restoring force as F = −mg·sinθ',
      'Applies the small-angle approximation sinθ ≈ θ (with arc displacement x = Lθ) to show F ≈ −(mg/L)x, i.e. F ∝ −x (SHM)',
      'Identifies the effective "spring constant" k_eff = mg/L and uses T = 2π√(m/k_eff)',
      'Derives T = 2π√(L/g)',
      'Explains that mass cancels because both the restoring force and the inertia scale with m',
      'States a limitation: the result holds only for small angles (sinθ ≈ θ); at large amplitude the true period is longer',
    ],
    sampleResponse: '(a) The component of gravity along the arc is F = −mg·sinθ. For small θ, sinθ ≈ θ = x/L, so F ≈ −(mg/L)x — a linear restoring force, hence SHM. (b) Treating k_eff = mg/L, T = 2π√(m/k_eff) = 2π√(m/(mg/L)) = 2π√(L/g). (c) The m in k_eff cancels the inertial m, so T is mass-independent. Limitation: it assumes sinθ ≈ θ, valid only for small amplitudes; larger swings have a longer true period.',
  },
  {
    id: 'phys-u6-frq-002',
    apUnit: 'physics-unit-6',
    simulationId: 'pendulum',
    prompt: 'A block of mass m on a frictionless surface is attached to a spring of constant k and oscillates with amplitude A. (a) Derive the period of oscillation. (b) Derive an expression for the maximum speed of the block in terms of k, m, and A. (c) A student claims that increasing the mass will change the period of this spring-block system the same way it changes the period of a simple pendulum. Evaluate this claim.',
    rubricPoints: [
      'States the spring-mass period T = 2π√(m/k) (from F = −kx and ω = √(k/m))',
      'Uses energy conservation ½kA² = ½mv_max² to relate maximum speed to amplitude',
      'Derives v_max = A√(k/m) (equivalently v_max = ωA)',
      'Identifies that the spring-mass period increases with mass (T ∝ √m)',
      'States that the simple-pendulum period T = 2π√(L/g) is independent of mass',
      'Concludes the student\'s claim is incorrect: mass affects the spring-block period but not the pendulum period',
    ],
    sampleResponse: '(a) F = −kx gives ω = √(k/m), so T = 2π√(m/k). (b) Energy conservation: ½kA² = ½mv_max² → v_max = A√(k/m) = ωA. (c) The claim is false. For the spring-block system T ∝ √m, so adding mass lengthens the period. For a simple pendulum T = 2π√(L/g) has no mass term, so mass has no effect — the two systems respond to mass differently.',
  },
]
