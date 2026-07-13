import { create } from 'zustand'
import type { Misconception, ExperimentChallenge, ChallengePhase, Explanation } from '@/types/ai'
import type { AISource } from '@/shared/ai/AIService'

export interface ConversationEntry {
  id: string
  question: string
  response: Explanation | null
  isLoading: boolean
  timestamp: number
  streamingBody?: string   // accumulated text during SSE stream; cleared on completion
  source?: AISource        // which backend answered
}

interface EducationalStore {
  // Cross-component highlight synchronization
  highlightedQuantity: string | null
  setHighlightedQuantity: (key: string | null) => void

  // User action tracking (feeds misconception engine)
  recentActions: string[]
  addAction: (action: string) => void
  clearActions: () => void

  // AI conversation history
  conversationHistory: ConversationEntry[]
  addConversation: (entry: ConversationEntry) => void
  updateConversation: (id: string, updates: Partial<ConversationEntry>) => void
  appendStreamingBody: (id: string, chunk: string) => void
  clearConversation: () => void

  // Active misconception alert
  activeMisconception: Misconception | null
  setActiveMisconception: (m: Misconception | null) => void

  // Guided experiment state machine
  activeChallenge: ExperimentChallenge | null
  challengePhase: ChallengePhase
  userPrediction: string
  userPredictionIndex: number | null   // which option index the user selected
  completedChallengeIds: string[]
  setActiveChallenge: (c: ExperimentChallenge | null) => void
  setChallengePhase: (phase: ChallengePhase) => void
  setUserPrediction: (p: string) => void
  setUserPredictionIndex: (i: number | null) => void
  markChallengeComplete: (id: string) => void

  // Classroom: wipe all learner progress (challenges, notebook, actions)
  resetProgress: () => void
}

export const useEducationalStore = create<EducationalStore>((set) => ({
  highlightedQuantity: null,
  setHighlightedQuantity: (key) => set({ highlightedQuantity: key }),

  recentActions: [],
  addAction: (action) =>
    set((s) => ({ recentActions: [...s.recentActions.slice(-29), action] })),
  clearActions: () => set({ recentActions: [] }),

  conversationHistory: [],
  addConversation: (entry) =>
    set((s) => ({ conversationHistory: [...s.conversationHistory, entry] })),
  updateConversation: (id, updates) =>
    set((s) => ({
      conversationHistory: s.conversationHistory.map((e) =>
        e.id === id ? { ...e, ...updates } : e
      ),
    })),
  appendStreamingBody: (id, chunk) =>
    set((s) => ({
      conversationHistory: s.conversationHistory.map((e) =>
        e.id === id ? { ...e, streamingBody: (e.streamingBody ?? '') + chunk } : e
      ),
    })),
  clearConversation: () => set({ conversationHistory: [] }),

  activeMisconception: null,
  setActiveMisconception: (m) => set({ activeMisconception: m }),

  activeChallenge: null,
  challengePhase: 'intro',
  userPrediction: '',
  userPredictionIndex: null,
  completedChallengeIds: [],
  setActiveChallenge: (c) =>
    set({ activeChallenge: c, challengePhase: 'intro', userPrediction: '', userPredictionIndex: null }),
  setChallengePhase: (phase) => set({ challengePhase: phase }),
  setUserPrediction: (p) => set({ userPrediction: p }),
  setUserPredictionIndex: (i) => set({ userPredictionIndex: i }),
  markChallengeComplete: (id) =>
    set((s) => ({
      completedChallengeIds: s.completedChallengeIds.includes(id)
        ? s.completedChallengeIds
        : [...s.completedChallengeIds, id],
    })),

  resetProgress: () =>
    set({
      completedChallengeIds: [],
      conversationHistory: [],
      recentActions: [],
      activeChallenge: null,
      challengePhase: 'intro',
      userPrediction: '',
      userPredictionIndex: null,
      activeMisconception: null,
    }),
}))
