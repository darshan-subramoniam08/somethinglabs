import { create } from 'zustand'
import type { ResearchDataset } from '@/content/types'

interface ResearchOverlayState {
  // The dataset currently being replicated over a live simulation (or null).
  activeDataset: ResearchDataset | null
  setActiveDataset: (d: ResearchDataset | null) => void
}

// Holds the dataset a simulation should overlay when opened via "Replicate This
// Study". A simulation's graph panel reads this and, if the dataset targets that
// simulation, draws the measured points over its live model curve.
export const useResearchOverlayStore = create<ResearchOverlayState>((set) => ({
  activeDataset: null,
  setActiveDataset: (d) => set({ activeDataset: d }),
}))
