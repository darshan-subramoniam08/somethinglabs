import {
  type Particle,
  type DiffusionState,
  type DiffusionParams,
  BOLTZMANN,
  GAS_CONSTANT,
  CHAMBER_WIDTH,
  CHAMBER_HEIGHT,
  MEMBRANE_X,
  EQUILIBRIUM_THRESHOLD,
  EQUILIBRIUM_MIN_FRAMES,
} from './DiffusionTypes'

const PHYSICS_DT = 1 / 120
const FLUX_WINDOW = 120   // frames for rolling flux average
const CELL_GRID   = 20   // NxN grid for concentration heatmap

// Physical radii in meters for Stokes-Einstein — world-unit particle radii are too large
const SOLUTE_PHYS_RADIUS  = 2.2e-10   // m — typical solute molecule
const SOLVENT_PHYS_RADIUS = 1.4e-10   // m — water molecule

// Wiener-process amplitude: sqrt(2D·dt).
// D = kT / (6πηr) — Stokes-Einstein; physRadius must be in metres.
// 1e3 bridges from physical m²/s to world units (1 unit ≈ 1e-7 m):
// D_world = D_phys / (1e-7)² = D_phys * 1e14  →  sqrt(2*D*dt)*1e3 gives reasonable visual motion.
function diffusionAmplitude(temp: number, viscosity: number, physRadius: number): number {
  const D = BOLTZMANN * temp / (6 * Math.PI * viscosity * physRadius)
  return Math.sqrt(2 * D * PHYSICS_DT) * 1e3
}

function gaussianRandom(): number {
  // Box-Muller transform
  const u = Math.random() + 1e-10
  const v = Math.random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

const HISTORY_SAMPLE_EVERY = 30  // record a row every N frames (~2Hz at 60fps)
const HISTORY_MAX          = 2000

interface HistoryRow {
  time:               number
  concentrationLeft:  number
  concentrationRight: number
  netFlux:            number
  osmoticPressure:    number
  temperature:        number
}

export class DiffusionEngine {
  private params: DiffusionParams
  state: DiffusionState

  // Performance counters
  crossingsThisSecond = 0
  private crossingFrames: number[] = []
  private frameCount = 0

  // Time-series history for CSV export
  history: HistoryRow[] = []

  // Heatmap density grid (NxN cells)
  densityGrid: Float32Array = new Float32Array(CELL_GRID * CELL_GRID)

  constructor(params: DiffusionParams) {
    this.params = { ...params }
    this.state  = this.buildInitialState(params)
  }

  private buildInitialState(params: DiffusionParams): DiffusionState {
    const particles: Particle[] = []
    let id = 0

    // Left side: solute-heavy (concentration gradient drives diffusion left→right)
    for (let i = 0; i < params.particleCount; i++) {
      particles.push({
        id: id++,
        x: Math.random() * (MEMBRANE_X - 2) + 0.5,
        y: Math.random() * (CHAMBER_HEIGHT - 2) + 1,
        vx: (Math.random() - 0.5) * 0.05,
        vy: (Math.random() - 0.5) * 0.05,
        type: 'solute',
        radius: params.soluteRadius,
        mass:   1.2,
      })
    }

    // Left solvent
    for (let i = 0; i < params.solventCount; i++) {
      particles.push({
        id: id++,
        x: Math.random() * (MEMBRANE_X - 2) + 0.5,
        y: Math.random() * (CHAMBER_HEIGHT - 2) + 1,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        type: 'solvent',
        radius: params.solventRadius,
        mass:   0.8,
      })
    }

    // Right side: no solute initially (drives osmosis or diffusion)
    for (let i = 0; i < params.solventCount; i++) {
      particles.push({
        id: id++,
        x: Math.random() * (MEMBRANE_X - 2) + MEMBRANE_X + 0.5,
        y: Math.random() * (CHAMBER_HEIGHT - 2) + 1,
        vx: (Math.random() - 0.5) * 0.06,
        vy: (Math.random() - 0.5) * 0.06,
        type: 'solvent',
        radius: params.solventRadius,
        mass:   0.8,
      })
    }

    const membrane = {
      x:                  MEMBRANE_X,
      solutePermeability:  params.solutePermeability,
      solventPermeability: params.solventPermeability,
      poreSize:            0.18,
    }

    return {
      particles,
      membrane,
      temperature:        params.temperature,
      time:               0,
      equilibriumReached: false,
      equilibriumFrames:  0,
      netFlux:            0,
      osmoticPressure:    0,
      concentrationLeft:  params.particleCount,
      concentrationRight: 0,
      fluxHistory:        [],
    }
  }

  step(): void {
    const { params, state } = this
    const speed      = params.speedScale ?? 1.0
    const soluteAmp  = diffusionAmplitude(params.temperature, params.viscosity, SOLUTE_PHYS_RADIUS)  * speed
    const solventAmp = diffusionAmplitude(params.temperature, params.viscosity, SOLVENT_PHYS_RADIUS) * speed

    let crossingsThisStep = 0

    for (let i = 0; i < state.particles.length; i++) {
      const p    = state.particles[i]
      const amp  = p.type === 'solute' ? soluteAmp : solventAmp
      const perm = p.type === 'solute'
        ? state.membrane.solutePermeability
        : state.membrane.solventPermeability

      // Capture side before any position changes — used for crossing detection below
      const prevSide = p.x < MEMBRANE_X ? 'left' : 'right'

      // Brownian motion: random velocity kick from thermal fluctuations
      p.vx += gaussianRandom() * amp
      p.vy += gaussianRandom() * amp

      // Velocity damping (light friction — keeps speeds bounded without killing Brownian motion)
      p.vx *= 0.998
      p.vy *= 0.998

      const nx = p.x + p.vx * PHYSICS_DT * 60 * speed
      const ny = p.y + p.vy * PHYSICS_DT * 60 * speed

      // Wall reflections
      if (nx <= p.radius) {
        p.vx = Math.abs(p.vx)
        p.x  = p.radius
      } else if (nx >= CHAMBER_WIDTH - p.radius) {
        p.vx = -Math.abs(p.vx)
        p.x  = CHAMBER_WIDTH - p.radius
      } else {
        p.x = nx
      }

      if (ny <= p.radius) {
        p.vy = Math.abs(p.vy)
        p.y  = p.radius
      } else if (ny >= CHAMBER_HEIGHT - p.radius) {
        p.vy = -Math.abs(p.vy)
        p.y  = CHAMBER_HEIGHT - p.radius
      } else {
        p.y = ny
      }

      // Membrane interaction: compare side before move vs. after move
      const newSide = p.x < MEMBRANE_X ? 'left' : 'right'

      if (prevSide !== newSide) {
        // Particle tried to cross; check permeability
        if (Math.random() < perm) {
          crossingsThisStep++
        } else {
          // Reflect back to original side
          if (prevSide === 'left') {
            p.x  = MEMBRANE_X - p.radius
            p.vx = -Math.abs(p.vx)
          } else {
            p.x  = MEMBRANE_X + p.radius
            p.vx = Math.abs(p.vx)
          }
        }
      }
    }

    // Engineering mode: simple particle-particle collision detection
    if (params.enableCollisions) {
      this.resolveCollisions()
    }

    // Update derived quantities
    this.updateDerived(crossingsThisStep)
    this.updateDensityGrid()

    state.time += PHYSICS_DT
    this.frameCount++

    // Record time-series row every HISTORY_SAMPLE_EVERY frames
    if (this.frameCount % HISTORY_SAMPLE_EVERY === 0) {
      this.history.push({
        time:               parseFloat(state.time.toFixed(3)),
        concentrationLeft:  state.concentrationLeft,
        concentrationRight: state.concentrationRight,
        netFlux:            parseFloat(state.netFlux.toFixed(3)),
        osmoticPressure:    parseFloat(state.osmoticPressure.toFixed(4)),
        temperature:        state.temperature,
      })
      if (this.history.length > HISTORY_MAX) this.history.shift()
    }
  }

  private resolveCollisions(): void {
    const ps = this.state.particles
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i]
        const b = ps[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const dist2 = dx * dx + dy * dy
        const minDist = a.radius + b.radius
        if (dist2 < minDist * minDist && dist2 > 1e-10) {
          const dist = Math.sqrt(dist2)
          const nx   = dx / dist
          const ny   = dy / dist
          const dvx  = a.vx - b.vx
          const dvy  = a.vy - b.vy
          const dot  = dvx * nx + dvy * ny
          if (dot > 0) {
            const m1 = a.mass, m2 = b.mass
            const impulse = (2 * dot) / (m1 + m2)
            a.vx -= impulse * m2 * nx
            a.vy -= impulse * m2 * ny
            b.vx += impulse * m1 * nx
            b.vy += impulse * m1 * ny
            // Separate overlapping particles
            const overlap = (minDist - dist) * 0.5
            a.x -= overlap * nx
            a.y -= overlap * ny
            b.x += overlap * nx
            b.y += overlap * ny
          }
        }
      }
    }
  }

  private updateDerived(crossingsThisStep: number): void {
    const { state } = this

    // Concentration: count solute per side
    let leftSolute = 0, rightSolute = 0
    for (const p of state.particles) {
      if (p.type !== 'solute') continue
      if (p.x < MEMBRANE_X) leftSolute++
      else rightSolute++
    }
    state.concentrationLeft  = leftSolute
    state.concentrationRight = rightSolute

    // Rolling flux (crossings per second)
    this.crossingFrames.push(crossingsThisStep)
    if (this.crossingFrames.length > FLUX_WINDOW) {
      this.crossingFrames.shift()
    }
    const totalCrossings = this.crossingFrames.reduce((a, b) => a + b, 0)
    state.netFlux = (totalCrossings / FLUX_WINDOW) * 120  // per second

    // Osmotic pressure: π = iMRT (ΔM = concentration difference / volume)
    const deltaC = Math.abs(leftSolute - rightSolute)
    const volume = (CHAMBER_WIDTH / 2) * CHAMBER_HEIGHT * 1e-14  // m³
    const molarity = (deltaC / volume) / 6.022e23  // mol/m³ → approx
    state.osmoticPressure = molarity * GAS_CONSTANT * state.temperature

    // Flux history for graph
    state.fluxHistory.push(state.netFlux)
    if (state.fluxHistory.length > 600) state.fluxHistory.shift()

    // Equilibrium detection
    const diff = Math.abs(leftSolute - rightSolute)
    if (diff <= EQUILIBRIUM_THRESHOLD) {
      state.equilibriumFrames++
      if (state.equilibriumFrames >= EQUILIBRIUM_MIN_FRAMES) {
        state.equilibriumReached = true
      }
    } else {
      state.equilibriumFrames = 0
      state.equilibriumReached = false
    }
  }

  private updateDensityGrid(): void {
    const grid = this.densityGrid
    grid.fill(0)
    const cellW = CHAMBER_WIDTH  / CELL_GRID
    const cellH = CHAMBER_HEIGHT / CELL_GRID

    for (const p of this.state.particles) {
      if (p.type !== 'solute') continue
      const ci = clamp(Math.floor(p.x / cellW), 0, CELL_GRID - 1)
      const cj = clamp(Math.floor(p.y / cellH), 0, CELL_GRID - 1)
      grid[cj * CELL_GRID + ci]++
    }

    // Simple 3x3 Gaussian smooth
    const src = new Float32Array(grid)
    const G   = [0.0625, 0.125, 0.0625, 0.125, 0.25, 0.125, 0.0625, 0.125, 0.0625]
    for (let j = 1; j < CELL_GRID - 1; j++) {
      for (let i = 1; i < CELL_GRID - 1; i++) {
        let v = 0
        let k = 0
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            v += src[(j + dj) * CELL_GRID + (i + di)] * G[k++]
          }
        }
        grid[j * CELL_GRID + i] = v
      }
    }
  }

  updateParams(params: DiffusionParams): void {
    this.params = { ...params }
    this.state.membrane.solutePermeability  = params.solutePermeability
    this.state.membrane.solventPermeability = params.solventPermeability
    this.state.temperature = params.temperature
  }

  reset(params: DiffusionParams): void {
    this.params = { ...params }
    this.state  = this.buildInitialState(params)
    this.crossingFrames = []
    this.frameCount     = 0
    this.densityGrid    = new Float32Array(CELL_GRID * CELL_GRID)
    this.history        = []
  }

  addParticles(side: 'left' | 'right', type: 'solute' | 'solvent', count: number): void {
    let id = this.state.particles.length
    const xBase = side === 'left' ? 1 : MEMBRANE_X + 1
    const xRange = MEMBRANE_X - 2
    const r     = type === 'solute' ? this.params.soluteRadius : this.params.solventRadius

    for (let i = 0; i < count; i++) {
      this.state.particles.push({
        id:     id++,
        x:      xBase + Math.random() * xRange,
        y:      1 + Math.random() * (CHAMBER_HEIGHT - 2),
        vx:     (Math.random() - 0.5) * 0.05,
        vy:     (Math.random() - 0.5) * 0.05,
        type,
        radius: r,
        mass:   type === 'solute' ? 1.2 : 0.8,
      })
    }
  }

  removeParticles(side: 'left' | 'right', type: 'solute' | 'solvent', count: number): void {
    let removed = 0
    this.state.particles = this.state.particles.filter((p) => {
      if (removed >= count) return true
      const onSide = side === 'left' ? p.x < MEMBRANE_X : p.x >= MEMBRANE_X
      if (onSide && p.type === type) { removed++; return false }
      return true
    })
  }

  // Fick's Law: J = -D * (dC/dx)
  computeFicksFlux(): number {
    const D      = BOLTZMANN * this.state.temperature /
                   (6 * Math.PI * this.params.viscosity * this.params.soluteRadius)
    const deltaC = (this.state.concentrationLeft - this.state.concentrationRight) /
                   (CHAMBER_HEIGHT * 1e-7)       // particles/m²
    const dx     = MEMBRANE_X * 1e-7             // m
    return -D * (deltaC / dx)                    // particles/m²/s
  }
}
