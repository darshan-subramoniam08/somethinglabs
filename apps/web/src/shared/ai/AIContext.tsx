import { createContext, useContext, type ReactNode } from 'react'
import type { AIService } from './AIService'
import { GeminiAIService } from './GeminiAIService'

// GeminiAIService streams from the backend Gemini engine and auto-falls back to
// SmartStubAIService on network errors or when the backend has no GEMINI_API_KEY.
const defaultService = new GeminiAIService()

const AIContext = createContext<AIService>(defaultService)

interface AIProviderProps {
  service?: AIService
  children: ReactNode
}

export function AIProvider({ service = defaultService, children }: AIProviderProps) {
  return <AIContext.Provider value={service}>{children}</AIContext.Provider>
}

export function useAI(): AIService {
  return useContext(AIContext)
}
