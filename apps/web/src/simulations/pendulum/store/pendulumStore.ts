import { create } from 'zustand'
import type { PendulumParams, PendulumState } from '../engine/PendulumTypes'
import { DEFAULT_PARAMS } from '../engine/PendulumTypes'

interface PendulumStore {
  params: PendulumParams
  physicsState: PendulumState | null

  updateParam: <K extends keyof PendulumParams>(key: K, value: PendulumParams[K]) => void
  setPhysicsState: (state: PendulumState) => void
  resetPhysics: () => void
}

export const usePendulumStore = create<PendulumStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),
  resetPhysics: () => set({ physicsState: null }),
}))
