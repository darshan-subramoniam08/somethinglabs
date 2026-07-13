import { create } from 'zustand'

interface IdentityState {
  userId: string | null       // anonymous Supabase auth.uid(), or null if unconfigured/offline
  ready: boolean              // true once the bootstrap attempt has resolved
  setUserId: (id: string | null) => void
  setReady: (ready: boolean) => void
}

// Lightweight identity holder so any component can read the current user id
// without re-awaiting the Supabase session. userId is null when persistence
// is unavailable — all progress features no-op in that case.
export const useIdentityStore = create<IdentityState>((set) => ({
  userId: null,
  ready: false,
  setUserId: (id) => set({ userId: id }),
  setReady: (ready) => set({ ready }),
}))
