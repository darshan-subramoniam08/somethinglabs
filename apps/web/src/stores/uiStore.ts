import { create } from 'zustand'
import type { SimulationMode, Notification } from '@/types'

interface UIState {
  mode: SimulationMode
  notifications: Notification[]

  setMode: (mode: SimulationMode) => void
  notify: (n: Omit<Notification, 'id'>) => void
  dismissNotification: (id: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  mode: 'beginner',
  notifications: [],

  setMode: (mode) => set({ mode }),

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
