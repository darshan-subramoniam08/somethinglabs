import { create } from 'zustand'
import type { ProjectileParams, ProjectileState } from '../engine/ProjectileTypes'
import { DEFAULT_PARAMS } from '../engine/ProjectileTypes'

interface ProjectileStore {
  params: ProjectileParams
  physicsState: ProjectileState | null

  updateParam: <K extends keyof ProjectileParams>(key: K, value: ProjectileParams[K]) => void
  setPhysicsState: (state: ProjectileState) => void
  resetPhysics: () => void
}

export const useProjectileStore = create<ProjectileStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),
  resetPhysics: () => set({ physicsState: null }),
}))
