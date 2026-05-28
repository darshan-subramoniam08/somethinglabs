import { create } from 'zustand'
import type { DiffusionParams, DiffusionState } from '../engine/DiffusionTypes'
import { DEFAULT_PARAMS } from '../engine/DiffusionTypes'

// Overlay toggles
export type DiffusionOverlay = 'heatmap' | 'flux-arrows' | 'velocity' | 'trails'

interface DiffusionStore {
  params: DiffusionParams
  physicsState: DiffusionState | null

  // Overlay visibility
  showHeatmap:    boolean
  showFluxArrows: boolean
  showVelocity:   boolean
  showTrails:     boolean

  updateParam: <K extends keyof DiffusionParams>(key: K, value: DiffusionParams[K]) => void
  setPhysicsState: (state: DiffusionState) => void
  resetPhysics: () => void
  toggleOverlay: (overlay: DiffusionOverlay) => void
}

export const useDiffusionStore = create<DiffusionStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  showHeatmap:    true,
  showFluxArrows: false,
  showVelocity:   false,
  showTrails:     false,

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
}))
