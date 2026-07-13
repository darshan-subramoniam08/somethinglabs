import { create } from 'zustand'

interface HighlightState {
  activeHighlights: string[]
  setHighlights(ids: string[]): void
  clearHighlights(): void
}

export const useHighlightStore = create<HighlightState>((set) => ({
  activeHighlights: [],

  setHighlights(ids) {
    set({ activeHighlights: ids })
  },

  clearHighlights() {
    set({ activeHighlights: [] })
  },
}))
