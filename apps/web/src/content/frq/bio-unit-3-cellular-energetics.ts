import type { FrqPrompt } from '../types'

export const BIO_UNIT_3_FRQS: FrqPrompt[] = [
  {
    id: 'bio-u3-frq-001',
    apUnit: 'bio-unit-3',
    simulationId: 'enzyme-kinetics',
    prompt: 'An enzyme catalyzes the conversion of substrate S to product P. (a) Describe the expected shape of a graph of reaction rate versus substrate concentration [S], and explain the shape in terms of enzyme–substrate interactions, identifying V_max and K_m. (b) A competitive inhibitor and a noncompetitive inhibitor are each tested. Predict and explain how each changes the apparent V_max and K_m. (c) Design a controlled experiment to determine whether an unknown inhibitor is competitive or noncompetitive.',
    rubricPoints: [
      'Describes a hyperbolic (saturation) curve that rises steeply then plateaus at V_max',
      'Explains the plateau as enzyme saturation — all active sites occupied — and identifies K_m as the [S] giving half V_max',
      'States the competitive inhibitor increases apparent K_m with V_max unchanged (substrate can outcompete it)',
      'States the noncompetitive inhibitor decreases V_max with K_m unchanged',
      'Designs an experiment measuring rate across a range of [S] with and without the inhibitor, holding enzyme amount, temperature, and pH constant',
      'Specifies the diagnostic result: if high [S] restores the original V_max the inhibitor is competitive; if V_max stays depressed regardless of [S] it is noncompetitive',
    ],
    sampleResponse: '(a) Rate vs [S] is hyperbolic: it rises nearly linearly at low [S], then bends over to a plateau at V_max once active sites saturate; K_m is the [S] at half V_max. (b) Competitive inhibitor: apparent K_m rises, V_max unchanged (excess substrate outcompetes it). Noncompetitive: V_max falls, K_m unchanged. (c) Measure rate over a range of [S] with and without inhibitor, controlling [E], temperature, and pH. If adding enough substrate recovers the original V_max, it is competitive; if V_max stays lowered at all [S], it is noncompetitive.',
  },
  {
    id: 'bio-u3-frq-002',
    apUnit: 'bio-unit-3',
    simulationId: 'enzyme-kinetics',
    prompt: 'A student measures the activity of a human digestive enzyme at temperatures from 0°C to 60°C and at pH values from 1 to 12. (a) Sketch and describe the expected shape of the activity-versus-temperature graph and explain the molecular basis for its rise and fall. (b) Explain why the activity-versus-pH graph also shows a single peak. (c) Predict whether the enzyme\'s loss of activity at 60°C would be reversible upon cooling, and justify your prediction.',
    rubricPoints: [
      'Describes a bell-shaped temperature curve peaking at an optimum (near ~37°C for a human enzyme)',
      'Explains the rising portion as increased kinetic energy / more frequent effective collisions',
      'Explains the falling portion as denaturation — heat disrupts hydrogen bonds and other interactions, deforming the active site',
      'States each enzyme has an optimal pH and describes a single-peaked pH curve',
      'Explains that extreme pH alters the ionization/charge of active-site and other amino-acid R-groups, disrupting substrate binding and structure',
      'Predicts the 60°C activity loss is largely irreversible (denaturation permanently disrupts tertiary structure) and justifies that cooling does not spontaneously refold most denatured enzymes',
    ],
    sampleResponse: '(a) The temperature curve is bell-shaped, peaking near 37°C. Below the optimum, warming raises kinetic energy and collision frequency, increasing rate; above it, heat breaks the hydrogen bonds and hydrophobic interactions holding the tertiary structure, denaturing the enzyme and collapsing the active site. (b) The pH curve peaks at the enzyme\'s optimal pH because deviations change the protonation of active-site residues, disrupting substrate binding and catalysis. (c) The loss at 60°C is largely irreversible: denaturation permanently disrupts the folded structure, and most enzymes do not spontaneously refold on cooling.',
  },
]
