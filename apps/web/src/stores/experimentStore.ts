import { create } from 'zustand'

export interface ExperimentSnapshot {
  id: string
  label: string
  params: Record<string, number | string>
  metrics: Record<string, number>
  timestamp: number
}

type Slot = 0 | 1

interface ExperimentState {
  slots: [ExperimentSnapshot | null, ExperimentSnapshot | null]

  saveSlot(slot: Slot, snap: ExperimentSnapshot): void
  clearSlot(slot: Slot): void
  clearAll(): void
}

export const useExperimentStore = create<ExperimentState>((set) => ({
  slots: [null, null],

  saveSlot(slot, snap) {
    set((s) => {
      const next: [ExperimentSnapshot | null, ExperimentSnapshot | null] = [...s.slots] as [ExperimentSnapshot | null, ExperimentSnapshot | null]
      next[slot] = snap
      return { slots: next }
    })
  },

  clearSlot(slot) {
    set((s) => {
      const next: [ExperimentSnapshot | null, ExperimentSnapshot | null] = [...s.slots] as [ExperimentSnapshot | null, ExperimentSnapshot | null]
      next[slot] = null
      return { slots: next }
    })
  },

  clearAll() {
    set({ slots: [null, null] })
  },
}))
