import { create } from 'zustand'
import type { EnzymeParams, EnzymeState } from '../engine/EnzymeTypes'
import { DEFAULT_PARAMS } from '../engine/EnzymeTypes'

interface EnzymeStore {
  params: EnzymeParams
  physicsState: EnzymeState | null

  updateParam: <K extends keyof EnzymeParams>(key: K, value: EnzymeParams[K]) => void
  setPhysicsState: (state: EnzymeState) => void
  resetPhysics: () => void
}

export const useEnzymeStore = create<EnzymeStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),
  resetPhysics: () => set({ physicsState: null }),
}))
