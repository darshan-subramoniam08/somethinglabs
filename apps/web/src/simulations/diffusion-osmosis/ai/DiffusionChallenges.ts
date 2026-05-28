import type { ExperimentChallenge } from '@/types/ai'

export const DIFFUSION_CHALLENGES: ExperimentChallenge[] = [
  {
    id:    'observe-diffusion',
    title: 'Watching Diffusion Happen',
    concept: 'diffusion',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'All solute particles start on the left side, and the membrane is impermeable to solute. Press play and observe. Where do you predict the particles will be after 30 seconds?',
    predictionPrompt:
      'The membrane is IMPERMEABLE to solute. After 30 seconds of simulation, where will most solute particles be?',
    predictionOptions: [
      'Spread equally on both sides',
      'Still mostly on the left (can\'t cross)',
      'All moved to the right side',
      'Randomly scattered on both sides',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Watch the concentration bar — does it change?',
      'Watch the flux graph — is there net crossing?',
      'Now set Membrane to "Semi-permeable" and observe again.',
    ],
    reflectionPrompt:
      'The membrane controlled which particles could cross. What changes when you allow solute to pass through?',
    aiExplanation: {
      beginner:     'An impermeable membrane blocks solute particles completely — like a fence with no openings. The solvent (water-like particles) can still cross, which is osmosis. When you open the membrane to solute, diffusion begins and particles spread until equilibrium.',
      ap:           'With solutePermeability = 0, J_solute = 0 regardless of the concentration gradient. When permeability is increased, J = -D·ΔC/Δx becomes nonzero and drives flux until ΔC → 0. Note: solvent flows from low solute (right) to high solute (left) — this is osmosis counteracting the gradient.',
      engineering:  'The Wiener-process stochastic model approximates Brownian motion: Δx = √(2D·Δt)·ξ where ξ~N(0,1). The permeability term acts as a Bernoulli filter on membrane crossing events. Watch how reducing dt to 0.001 (increase steps/frame) changes flux statistics — this is numerical convergence.',
    },
  },
  {
    id:    'temperature-effect',
    title: 'Temperature and Diffusion Rate',
    concept: 'diffusion',
    modes: ['beginner', 'ap', 'engineering'],
    intro:
      'The Stokes-Einstein equation says D = kT/(6πηr). Higher temperature means higher diffusion coefficient — particles move faster. Test this prediction.',
    predictionPrompt:
      'Set membrane to "Semi-permeable" (solute can cross). Run at 300 K until equilibrium, then reset and run at 380 K. What do you predict about equilibrium time?',
    predictionOptions: [
      'Same time — temperature doesn\'t affect diffusion',
      'Faster at higher temperature (more kinetic energy)',
      'Slower at higher temperature (particles collide more)',
      'Much faster — 2× temperature means 4× speed',
    ],
    predictionCorrectIndex: 1,
    observationPrompts: [
      'Watch the flux graph — which temperature shows higher initial flux?',
      'Does the equilibrium concentration change with temperature?',
      'Compare the particle motion visually — what do you notice?',
    ],
    reflectionPrompt:
      'Temperature sped up diffusion but didn\'t change the FINAL equilibrium state. Why? What determines where equilibrium is, if not temperature?',
    aiExplanation: {
      beginner:     'Higher temperature gives particles more kinetic energy, so they move faster and hit the membrane more often. Equilibrium is still reached at the same 50/50 distribution — temperature just affects HOW FAST you get there, not where you end up.',
      ap:           'D ∝ T (Stokes-Einstein). Doubling T doubles D, doubling diffusion rate. Equilibrium concentration is determined purely by the symmetry of the chamber — 50% each side for equal volumes. The rate equation dC/dt = -D·(ΔC/Δx) shows that higher D means faster approach to equilibrium.',
      engineering:  'The amplitude of the Wiener process Δx = √(2D·dt) scales as √T. Run the simulation with timeScale=0.5 at both temperatures and count equilibrium frames — this gives the effective rate constant k_eq ≈ D/L² where L is membrane-to-wall distance. Verify: k_eq(380K)/k_eq(300K) ≈ 380/300 ≈ 1.27.',
    },
  },
  {
    id:    'osmotic-pressure',
    title: 'Osmotic Pressure',
    concept: 'osmosis',
    modes: ['ap', 'engineering'],
    intro:
      'With a semi-permeable membrane (solute impermeable, solvent permeable), osmotic pressure develops. The van\'t Hoff equation predicts: π = iMRT. Can you verify this relationship?',
    predictionPrompt:
      'Start with 40 solute particles on the left, 0 on the right. Set membrane to semi-permeable. The osmotic pressure formula gives π = iMRT where M is the concentration difference. What happens to the osmotic pressure as equilibrium is approached?',
    predictionOptions: [
      'Stays constant throughout',
      'Increases then decreases as equilibrium approaches',
      'Decreases as concentration gradient drops',
      'Only appears at equilibrium',
    ],
    predictionCorrectIndex: 2,
    observationPrompts: [
      'Watch the Osmotic Pressure readout as the simulation runs.',
      'Does solvent flow in the expected direction (toward higher solute)?',
      'What is the osmotic pressure when equilibrium is reached?',
    ],
    reflectionPrompt:
      'The osmotic pressure drives solvent flow. As concentrations equalize, the driving force disappears. How would you use this to explain why cells shrivel in salt water?',
    aiExplanation: {
      ap:           'π = iMRT where i=1 (non-electrolyte), M = ΔC/V, R = 8.314 J/(mol·K), T = 300 K. As ΔC decreases (diffusion approaches equilibrium), π decreases proportionally. In this simulation, π → 0 as ΔC → 0. A cell in saltwater has external [NaCl] > internal, so water leaves the cell (crenation).',
      engineering:  'The π = iMRT relation emerges from the chemical potential difference Δμ = RT·ln(C₂/C₁). For dilute solutions (approximation used here), ln(C₂/C₁) ≈ (C₂-C₁)/C₁. Note the simulation\'s ΔC is in particles, not moles — scale by Avogadro\'s number to get SI pressure. Verify: osmotic pressure ≈ concentration gradient × kT × numerical_scale_factor.',
    },
  },
]

export function generateDiffusionChips(
  deltaC: number,
  equilibriumReached: boolean,
  flux: number,
  isRunning: boolean,
): string[] {
  if (!isRunning) {
    return [
      'What is diffusion?',
      'What is osmosis?',
      'Suggest an experiment',
    ]
  }

  const chips: string[] = []

  if (equilibriumReached) {
    chips.push('Why did diffusion stop?')
    chips.push('What is equilibrium?')
  } else if (Math.abs(deltaC) > 20) {
    chips.push('Why are particles moving?')
    chips.push('What is Fick\'s Law?')
  } else if (flux < 1) {
    chips.push('Why is flux decreasing?')
    chips.push('How close to equilibrium are we?')
  }

  chips.push('How does temperature affect diffusion?')
  return chips.slice(0, 4)
}
