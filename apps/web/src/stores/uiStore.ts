import { create } from 'zustand'
import type { SimulationMode, PanelId, Notification } from '@/types'

type PanelVisibility = Record<PanelId, boolean>

interface UIState {
  mode: SimulationMode
  openPanels: PanelVisibility
  notifications: Notification[]

  setMode: (mode: SimulationMode) => void
  togglePanel: (id: PanelId) => void
  setPanelOpen: (id: PanelId, open: boolean) => void
  notify: (n: Omit<Notification, 'id'>) => void
  dismissNotification: (id: string) => void
}

const DEFAULT_PANELS: PanelVisibility = {
  controls: true,
  equations: false,
  graphs: true,
  vectors: true,
  measurements: false,
  'ai-assistant': false,
}

export const useUIStore = create<UIState>((set) => ({
  mode: 'beginner',
  openPanels: DEFAULT_PANELS,
  notifications: [],

  setMode: (mode) => {
    // Promote panel defaults when upgrading modes
    set((s) => ({
      mode,
      openPanels: {
        ...s.openPanels,
        equations: mode !== 'beginner' ? true : s.openPanels.equations,
        measurements: mode === 'engineering' ? true : s.openPanels.measurements,
      },
    }))
  },

  togglePanel: (id) =>
    set((s) => ({
      openPanels: { ...s.openPanels, [id]: !s.openPanels[id] },
    })),

  setPanelOpen: (id, open) =>
    set((s) => ({ openPanels: { ...s.openPanels, [id]: open } })),

  notify: (n) => {
    const id = crypto.randomUUID()
    set((s) => ({ notifications: [...s.notifications, { ...n, id }] }))
    if (n.dismissAfter) {
      setTimeout(
        () => set((s) => ({ notifications: s.notifications.filter((x) => x.id !== id) })),
        n.dismissAfter
      )
    }
  },

  dismissNotification: (id) =>
    set((s) => ({ notifications: s.notifications.filter((x) => x.id !== id) })),
}))
