import { create } from 'zustand'
import type { PopulationParams, PopulationState } from '../engine/PopulationTypes'
import { DEFAULT_PARAMS } from '../engine/PopulationTypes'

interface PopulationStore {
  params: PopulationParams
  physicsState: PopulationState | null

  updateParam: <K extends keyof PopulationParams>(key: K, value: PopulationParams[K]) => void
  setPhysicsState: (state: PopulationState) => void
  resetPhysics: () => void
}

export const usePopulationStore = create<PopulationStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),

  resetPhysics: () => set({ physicsState: null }),
}))
