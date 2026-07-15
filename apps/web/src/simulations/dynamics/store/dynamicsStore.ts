import { create } from 'zustand'
import type { DynamicsParams, DynamicsState, ForceVector } from '../engine/DynamicsTypes'
import { DEFAULT_PARAMS } from '../engine/DynamicsTypes'

export type ForceKey = ForceVector['key']

interface DynamicsStore {
  params: DynamicsParams
  physicsState: DynamicsState | null

  // Free-body-diagram per-force visibility toggles
  showForce: Record<ForceKey, boolean>

  updateParam: <K extends keyof DynamicsParams>(key: K, value: DynamicsParams[K]) => void
  setPhysicsState: (state: DynamicsState) => void
  resetPhysics: () => void
  toggleForce: (key: ForceKey) => void
}

export const useDynamicsStore = create<DynamicsStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  showForce: { weight: true, normal: true, applied: true, friction: true, net: true },

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),
  resetPhysics: () => set({ physicsState: null }),

  toggleForce: (key) =>
    set((s) => ({ showForce: { ...s.showForce, [key]: !s.showForce[key] } })),
}))
