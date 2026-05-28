import { create } from 'zustand'
import type { PlaybackStatus } from '@/types/simulation'
import type { DataChannel } from '@/types/simulation'

export interface SimulationDiagnostics {
  integrator?: string
  stepTimeMs?: number
  particleCount?: number
  extraLabel?: string
}

// Module-level frame-time ring for FPS computation (not reactive, updated on each tick)
let _frameTimes: number[] = []

interface SimulationState {
  activeSimulationId: string | null
  status: PlaybackStatus
  elapsedTime: number
  channels: DataChannel[]
  frameCount: number
  fps: number
  diagnostics: SimulationDiagnostics

  setActiveSimulation: (id: string) => void
  setStatus: (status: PlaybackStatus) => void
  setElapsedTime: (t: number) => void
  updateChannels: (channels: DataChannel[]) => void
  setDiagnostics: (d: Partial<SimulationDiagnostics>) => void
  tickFrame: () => void
  reset: () => void
}

export const useSimulationStore = create<SimulationState>((set) => ({
  activeSimulationId: null,
  status: 'idle',
  elapsedTime: 0,
  channels: [],
  frameCount: 0,
  fps: 0,
  diagnostics: {},

  setActiveSimulation: (id) => set({ activeSimulationId: id }),
  setStatus: (status) => set({ status }),
  setElapsedTime: (t) => set({ elapsedTime: t }),
  updateChannels: (channels) => set({ channels }),
  setDiagnostics: (d) => set((s) => ({ diagnostics: { ...s.diagnostics, ...d } })),

  tickFrame: () => {
    const now = performance.now()
    _frameTimes = _frameTimes.filter((t) => now - t < 1000)
    _frameTimes.push(now)
    const fps = _frameTimes.length
    set((s) => ({ frameCount: s.frameCount + 1, fps }))
  },

  reset: () => {
    _frameTimes = []
    set({ status: 'idle', elapsedTime: 0, channels: [], frameCount: 0, fps: 0, diagnostics: {} })
  },
}))
