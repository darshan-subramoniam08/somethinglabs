import { create } from 'zustand'
import type { DiffusionParams, DiffusionState } from '../engine/DiffusionTypes'
import { DEFAULT_PARAMS } from '../engine/DiffusionTypes'

// Overlay toggles
export type DiffusionOverlay = 'heatmap' | 'flux-arrows' | 'velocity' | 'trails'

type ParticlesFn = (side: 'left' | 'right', type: 'solute' | 'solvent', count: number) => void

interface DiffusionStore {
  params: DiffusionParams
  physicsState: DiffusionState | null

  // Overlay visibility
  showHeatmap:    boolean
  showFluxArrows: boolean
  showVelocity:   boolean
  showTrails:     boolean

  // Callbacks wired by DiffusionLifecycle to forward particle changes to the engine
  addParticlesFn:    ParticlesFn | null
  removeParticlesFn: ParticlesFn | null

  updateParam: <K extends keyof DiffusionParams>(key: K, value: DiffusionParams[K]) => void
  setPhysicsState: (state: DiffusionState) => void
  resetPhysics: () => void
  toggleOverlay: (overlay: DiffusionOverlay) => void
  setAddParticlesFn:    (fn: ParticlesFn | null) => void
  setRemoveParticlesFn: (fn: ParticlesFn | null) => void
  addParticles:    (side: 'left' | 'right', type: 'solute' | 'solvent', count: number) => void
  removeParticles: (side: 'left' | 'right', type: 'solute' | 'solvent', count: number) => void
}

export const useDiffusionStore = create<DiffusionStore>((set, get) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  showHeatmap:    true,
  showFluxArrows: false,
  showVelocity:   false,
  showTrails:     false,

  addParticlesFn:    null,
  removeParticlesFn: null,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),

  resetPhysics: () => set({ physicsState: null }),

  toggleOverlay: (overlay) =>
    set((s) => ({
      showHeatmap:    overlay === 'heatmap'     ? !s.showHeatmap    : s.showHeatmap,
      showFluxArrows: overlay === 'flux-arrows' ? !s.showFluxArrows : s.showFluxArrows,
      showVelocity:   overlay === 'velocity'    ? !s.showVelocity   : s.showVelocity,
      showTrails:     overlay === 'trails'      ? !s.showTrails     : s.showTrails,
    })),

  setAddParticlesFn:    (fn) => set({ addParticlesFn: fn }),
  setRemoveParticlesFn: (fn) => set({ removeParticlesFn: fn }),

  addParticles: (side, type, count) => {
    get().addParticlesFn?.(side, type, count)
  },

  removeParticles: (side, type, count) => {
    get().removeParticlesFn?.(side, type, count)
  },
}))
