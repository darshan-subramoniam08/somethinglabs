import { create } from 'zustand'

export interface TimelineSnapshot {
  t: number
  values: Record<string, number>
}

interface TimelineState {
  snapshots:    TimelineSnapshot[]    // ring buffer, capped at MAX_SNAPSHOTS
  scrubIndex:   number | null         // null = live view; 0..n-1 = scrubbing
  scrubOverride: Record<string, number> | null  // snapshot values pushed to measurement panels
  bookmarks:    number[]              // list of snapshot indices marked as bookmarks

  record(t: number, values: Record<string, number>): void
  setScrubIndex(index: number | null): void
  toggleBookmark(index: number): void
  clear(): void
}

const MAX_SNAPSHOTS = 600  // 60s at 10Hz

export const useTimelineStore = create<TimelineState>((set, get) => ({
  snapshots:    [],
  scrubIndex:   null,
  scrubOverride: null,
  bookmarks:    [],

  record(t, values) {
    set((s) => {
      const next = [...s.snapshots, { t, values }]
      if (next.length > MAX_SNAPSHOTS) next.shift()
      return { snapshots: next }
    })
  },

  setScrubIndex(index) {
    const { snapshots } = get()
    const override = index !== null && snapshots[index] ? snapshots[index].values : null
    set({ scrubIndex: index, scrubOverride: override })
  },

  toggleBookmark(index) {
    set((s) => {
      const exists = s.bookmarks.includes(index)
      return {
        bookmarks: exists
          ? s.bookmarks.filter((b) => b !== index)
          : [...s.bookmarks, index].sort((a, b) => a - b),
      }
    })
  },

  clear() {
    set({ snapshots: [], scrubIndex: null, scrubOverride: null, bookmarks: [] })
  },
}))
