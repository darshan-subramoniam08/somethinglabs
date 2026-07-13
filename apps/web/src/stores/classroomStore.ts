import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ClassroomState {
  teacherMode: boolean
  hasSeenOnboarding: boolean

  toggleTeacherMode: () => void
  setSeenOnboarding: (seen: boolean) => void
}

// Persisted classroom settings (localStorage only — no IndexedDB, no service worker,
// safe on locked-down school Chromebooks).
export const useClassroomStore = create<ClassroomState>()(
  persist(
    (set) => ({
      teacherMode: false,
      hasSeenOnboarding: false,

      toggleTeacherMode: () => set((s) => ({ teacherMode: !s.teacherMode })),
      setSeenOnboarding: (seen) => set({ hasSeenOnboarding: seen }),
    }),
    { name: 'sl-classroom' }
  )
)
