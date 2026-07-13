import type { BankFlashcard } from '../types'

export const BIO_UNIT_2_FLASHCARDS: BankFlashcard[] = [
  {
    id: 'bio-u2-fc-001',
    apUnit: 'bio-unit-2',
    simulationId: 'diffusion-osmosis',
    front: 'Hypotonic vs hypertonic vs isotonic — what happens to a cell in each?',
    back: 'Hypotonic (lower solute outside): water enters, cell swells. Hypertonic (higher solute outside): water leaves, cell shrinks. Isotonic: no net water movement. "Tonicity" describes the solution relative to the cell.',
  },
  {
    id: 'bio-u2-fc-002',
    apUnit: 'bio-unit-2',
    simulationId: 'diffusion-osmosis',
    front: 'Why do animal and plant cells respond differently in a hypotonic solution?',
    back: 'Both take in water. An animal cell (no wall) can swell until it lyses (bursts). A plant cell\'s rigid cell wall resists expansion, building turgor pressure that stops net influx — the cell becomes turgid but does not burst.',
  },
  {
    id: 'bio-u2-fc-003',
    apUnit: 'bio-unit-2',
    simulationId: 'diffusion-osmosis',
    front: 'Water potential equation and the direction of water flow',
    back: 'Ψ = Ψ_p + Ψ_s (pressure potential + solute potential). Pure water at atmospheric pressure has Ψ = 0; adding solute makes Ψ_s negative. Water always moves from higher (less negative) Ψ to lower (more negative) Ψ.',
  },
  {
    id: 'bio-u2-fc-004',
    apUnit: 'bio-unit-2',
    simulationId: 'diffusion-osmosis',
    front: 'Solute potential formula Ψ_s = −iCRT',
    back: 'i = ionization constant (1 for sucrose, 2 for NaCl, etc.), C = molar concentration, R = 0.0831 L·bar/(mol·K), T = temperature in kelvin. More dissolved particles → more negative Ψ_s → stronger pull on water.',
  },
]
