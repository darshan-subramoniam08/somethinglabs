import { create } from 'zustand'
import type { PlaybackStatus } from '@/types/simulation'
import type { DataChannel } from '@/types/simulation'

// Generic simulation state that all simulation slices extend.
// Each feature adds its own Zustand store for simulation-specific state.

interface SimulationState {
  activeSimulationId: string | null
  status: PlaybackStatus
  elapsedTime: number
  channels: DataChannel[]     // live data for graphing
  frameCount: number          // incremented each physics step → triggers renders

  setActiveSimulation: (id: string) => void
  setStatus: (status: PlaybackStatus) => void
  setElapsedTime: (t: number) => void
  updateChannels: (channels: DataChannel[]) => void
  tickFrame: () => void
  reset: () => void
}

export const useSimulationStore = create<SimulationState>((set) => ({
  activeSimulationId: null,
  status: 'idle',
  elapsedTime: 0,
  channels: [],
  frameCount: 0,

  setActiveSimulation: (id) => set({ activeSimulationId: id }),
  setStatus: (status) => set({ status }),
  setElapsedTime: (t) => set({ elapsedTime: t }),
  updateChannels: (channels) => set({ channels }),
  tickFrame: () => set((s) => ({ frameCount: s.frameCount + 1 })),
  reset: () =>
    set({
      status: 'idle',
      elapsedTime: 0,
      channels: [],
      frameCount: 0,
    }),
}))
