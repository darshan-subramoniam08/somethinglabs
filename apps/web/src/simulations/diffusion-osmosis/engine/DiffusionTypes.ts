// State and parameter types for the Diffusion & Osmosis simulation.

export interface Particle {
  id: number
  x: number      // world coords, range [0, CHAMBER_WIDTH]
  y: number      // world coords, range [0, CHAMBER_HEIGHT]
  vx: number
  vy: number
  type: 'solute' | 'solvent'
  radius: number
  mass: number
}

export interface MembraneConfig {
  x: number                // x-position of membrane (center of chamber)
  solutePermeability: number   // 0 = impermeable, 1 = fully permeable
  solventPermeability: number
  poreSize: number             // visual pore radius (affects rendering)
}

export interface DiffusionState {
  particles: Particle[]
  membrane: MembraneConfig
  temperature: number          // Kelvin — affects diffusion coefficient
  time: number
  equilibriumReached: boolean
  equilibriumFrames: number    // consecutive frames near equilibrium
  netFlux: number              // particles per second crossing membrane (rolling avg)
  osmoticPressure: number      // π = iMRT, Pa
  concentrationLeft: number    // particles per unit area, left side
  concentrationRight: number
  fluxHistory: number[]        // rolling buffer for flux graph
}

export interface DiffusionParams {
  particleCount: number         // initial solute particles on left side
  solventCount: number          // solvent particles per side
  temperature: number           // K
  viscosity: number             // Pa·s (η), affects diffusion coefficient
  soluteRadius: number          // world units
  solventRadius: number         // world units
  solutePermeability: number
  solventPermeability: number
  enableCollisions: boolean     // Engineering mode particle-particle collisions
  speedScale: number            // visual speed multiplier (0.1 – 3.0)
}

// Physical constants
export const BOLTZMANN   = 1.380649e-23  // J/K
export const GAS_CONSTANT = 8.314        // J/(mol·K)
export const AVOGADRO    = 6.022e23      // mol⁻¹

// Chamber dimensions in world units (1 unit ≈ 1e-7 m, scaled for visibility)
export const CHAMBER_WIDTH  = 20
export const CHAMBER_HEIGHT = 12
export const MEMBRANE_X     = CHAMBER_WIDTH / 2

export const DEFAULT_PARAMS: DiffusionParams = {
  particleCount:       6,     // solute on left side
  solventCount:        8,     // solvent per side
  temperature:         300,   // K (≈ room temp)
  viscosity:           1e-3,  // Pa·s (water)
  soluteRadius:        0.22,
  solventRadius:       0.14,
  solutePermeability:  0.0,   // impermeable to solute by default (osmosis scenario)
  solventPermeability: 1.0,
  enableCollisions:    false,
  speedScale:          1.0,
}

// Equilibrium: |ΔC| < threshold for EQUILIBRIUM_MIN_FRAMES consecutive frames
export const EQUILIBRIUM_THRESHOLD  = 3   // particles
export const EQUILIBRIUM_MIN_FRAMES = 60
