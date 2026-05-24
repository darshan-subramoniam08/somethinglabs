import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IntegratorKey } from '@/shared/simulation'
import type { SceneConfig } from '@/types/rendering'

interface SettingsState {
  integrator: IntegratorKey
  timeScale: number           // multiplier: 0.1x → 10x
  showExperimentalNoise: boolean
  scene: SceneConfig

  setIntegrator: (key: IntegratorKey) => void
  setTimeScale: (scale: number) => void
  toggleNoise: () => void
  updateScene: (partial: Partial<SceneConfig>) => void
}

const DEFAULT_SCENE: SceneConfig = {
  camera: {
    mode: 'orbit',
    position: { x: 0, y: 4, z: 8 },
    target: { x: 0, y: 0, z: 0 },
    fov: 50,
  },
  showGrid: true,
  showAxes: false,
  showShadows: true,
  bloomIntensity: 0.4,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      integrator: 'rk4',
      timeScale: 1,
      showExperimentalNoise: false,
      scene: DEFAULT_SCENE,

      setIntegrator: (key) => set({ integrator: key }),
      setTimeScale: (scale) => set({ timeScale: Math.max(0.1, Math.min(10, scale)) }),
      toggleNoise: () => set((s) => ({ showExperimentalNoise: !s.showExperimentalNoise })),
      updateScene: (partial) =>
        set((s) => ({ scene: { ...s.scene, ...partial } })),
    }),
    { name: 'sl-settings' }
  )
)
