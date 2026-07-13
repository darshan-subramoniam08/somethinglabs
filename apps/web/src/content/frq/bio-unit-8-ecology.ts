import type { FrqPrompt } from '../types'

export const BIO_UNIT_8_FRQS: FrqPrompt[] = [
  {
    id: 'bio-u8-frq-001',
    apUnit: 'bio-unit-8',
    simulationId: 'population-dynamics',
    prompt: 'A population of deer is introduced to a large island with abundant resources and no predators. (a) Sketch and describe the expected growth curve for the first several generations, and give the equation that models it. (b) Explain how and why the growth pattern changes as the population becomes large relative to the island\'s resources, giving the modified equation. (c) Identify the population size at which the number of new individuals added per unit time is greatest, and explain its significance for wildlife management.',
    rubricPoints: [
      'Describes initial exponential (J-shaped) growth and gives dN/dt = rN',
      'Explains that early growth is rapid because resources are unlimited and per-capita rate stays near r',
      'Describes the transition to logistic (S-shaped) growth as resources become limiting, giving dN/dt = rN(1−N/K)',
      'Explains that density-dependent factors (competition for food/space, disease) reduce per-capita growth as N approaches K',
      'Identifies N = K/2 as the size where dN/dt is maximized',
      'Connects N = K/2 to maximum sustainable yield / harvesting near half the carrying capacity for management',
    ],
    sampleResponse: '(a) With no predators and abundant resources the deer grow exponentially — a J-curve modeled by dN/dt = rN, since per-capita rate stays near r. (b) As the herd grows large relative to the island, food and space run short; density-dependent competition and disease lower the per-capita rate, and growth follows the logistic model dN/dt = rN(1−N/K), leveling off at carrying capacity K in an S-curve. (c) The greatest number added per unit time occurs at N = K/2 (the peak of the logistic dN/dt parabola); managers harvest near this size to sustain the maximum yield.',
  },
  {
    id: 'bio-u8-frq-002',
    apUnit: 'bio-unit-8',
    simulationId: 'population-dynamics',
    prompt: 'In a predator-prey system (e.g. lynx and hare), the two populations oscillate over time. (a) Describe the relationship between the timing of the prey and predator population peaks, and explain the biological reason for it. (b) Using the Lotka-Volterra framework, explain what happens to the average prey population if the predator death rate increases. (c) Explain why populations starting exactly at the equilibrium point show no oscillation.',
    rubricPoints: [
      'States that the predator peak follows (lags) the prey peak',
      'Explains the lag: predators require abundant prey and reproductive time before their numbers rise, then crash as prey decline',
      'Identifies the equilibrium prey level as γ/δ (and predator level as α/β) in the Lotka-Volterra model',
      'Explains that increasing the predator death rate γ raises the average prey population (counterintuitively) because equilibrium prey = γ/δ',
      'States that starting at the equilibrium point produces no net change in either population',
      'Explains that the equilibrium is a neutral center — trajectories are closed orbits whose amplitude depends on the initial distance from equilibrium',
    ],
    sampleResponse: '(a) The predator peak lags the prey peak: predators only increase while prey are abundant and need time to reproduce, so they keep rising after prey have peaked, then fall as prey decline. (b) Equilibrium prey = γ/δ in Lotka-Volterra, so raising the predator death rate γ paradoxically increases the average prey population. (c) At the equilibrium point (γ/δ, α/β), births and deaths exactly balance for both species, so there is no net change; the equilibrium is a neutral center and oscillation amplitude grows with how far the start is from it.',
  },
]
