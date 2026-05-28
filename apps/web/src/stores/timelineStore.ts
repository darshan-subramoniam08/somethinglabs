import { create } from 'zustand'

export interface TimelineSnapshot {
  t: number
  values: Record<string, number>
}

interface TimelineState {
  snapshots: TimelineSnapshot[]    // ring buffer, capped at MAX_SNAPSHOTS
  scrubIndex: number | null        // null = live view; 0..n-1 = scrubbing

  record(t: number, values: Record<string, number>): void
  setScrubIndex(index: number | null): void
  clear(): void
}

const MAX_SNAPSHOTS = 600  // 60s at 10Hz

export const useTimelineStore = create<TimelineState>((set) => ({
  snapshots:  [],
  scrubIndex: null,

  record(t, values) {
    set((s) => {
      const next = [...s.snapshots, { t, values }]
      if (next.length > MAX_SNAPSHOTS) next.shift()
      return { snapshots: next }
    })
  },

  setScrubIndex(index) {
    set({ scrubIndex: index })
  },

  clear() {
    set({ snapshots: [], scrubIndex: null })
  },
}))
