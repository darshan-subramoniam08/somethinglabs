import type { FrqPrompt } from '../types'

export const BIO_UNIT_2_FRQS: FrqPrompt[] = [
  {
    id: 'bio-u2-frq-001',
    apUnit: 'bio-unit-2',
    simulationId: 'diffusion-osmosis',
    prompt: 'A student places identical potato cores into five beakers containing sucrose solutions of 0.0M, 0.2M, 0.4M, 0.6M, and 0.8M. After 24 hours, the student measures percent change in mass for each core and plots the data. (a) Describe the expected shape of the graph and explain the biological reasoning behind it. (b) Explain how the student could use this graph to estimate the solute potential of the potato tissue. (c) Predict what would happen to a core placed in distilled water, and justify your answer using the concept of water potential.',
    rubricPoints: [
      'Describes a negative linear (or near-linear) relationship between solute concentration and percent mass change',
      'Explains that at low external solute concentration, water enters the cells (mass increases); at high concentration, water leaves (mass decreases)',
      'Identifies that the x-intercept of the graph (where % mass change = 0) represents the point where the potato tissue\'s solute potential equals the external solution\'s solute potential — no net water movement',
      'Correctly states or applies Ψ = Ψp + Ψs',
      'Predicts mass increase for the distilled water case',
      'Justifies using water potential: water moves from an area of higher (less negative) water potential to lower (more negative) water potential, and pure water has the highest possible water potential (Ψ=0)',
    ],
    sampleResponse: '(a) The graph is a downward (negative) trend: cores in dilute solutions gain mass, cores in concentrated solutions lose mass, crossing zero somewhere in between. Water enters cells when the external solution is hypotonic and leaves when hypertonic. (b) The x-intercept (0% mass change) marks the isotonic point, where the solution\'s Ψ_s equals the tissue\'s solute potential; reading that concentration and applying Ψ_s = −iCRT estimates the tissue\'s Ψ_s. (c) In distilled water (Ψ = 0, the maximum), water potential is higher outside than inside the cells, so water enters and the core gains mass.',
  },
  {
    id: 'bio-u2-frq-002',
    apUnit: 'bio-unit-2',
    simulationId: 'diffusion-osmosis',
    prompt: 'A researcher places a human red blood cell and a plant cell into the same beaker of hypotonic solution and observes them under a microscope. (a) Predict and explain what happens to each cell, referencing the direction of water movement. (b) Explain why the two cells reach different final states even though they are in the identical solution. (c) A saltwater fish is transferred to fresh water. Using the concept of tonicity, explain the osmotic challenge it now faces.',
    rubricPoints: [
      'States that water enters both cells because the solution is hypotonic (higher water potential outside than inside)',
      'Predicts the red blood cell swells and may lyse (burst) because it lacks a cell wall',
      'Predicts the plant cell becomes turgid but does not burst',
      'Attributes the difference to the plant cell wall, which generates turgor (pressure) potential that opposes further water entry',
      'Identifies that in fresh water the fish\'s body fluids are hypertonic to the environment, so water flows into the fish',
      'Explains the fish must osmoregulate (e.g. excrete large volumes of dilute urine / actively take up ions) to avoid swelling',
    ],
    sampleResponse: '(a) The solution is hypotonic to both cells, so water moves in by osmosis. (b) The red blood cell has no wall and swells until it lyses; the plant cell\'s rigid wall builds turgor pressure that halts influx, so it becomes turgid but intact — same solution, different outcome because of the wall. (c) In fresh water the fish\'s internal fluids are hypertonic to the surroundings, so water floods in; it must osmoregulate by producing copious dilute urine and actively absorbing ions through its gills.',
  },
]
