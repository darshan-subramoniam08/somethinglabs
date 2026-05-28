import { createContext, useContext, type ReactNode } from 'react'
import type { AIService } from './AIService'
import { ClaudeAIService } from './ClaudeAIService'

// ClaudeAIService auto-falls back to SmartStubAIService on network errors
// and to SmartStubAIService when the backend has no ANTHROPIC_API_KEY.
const defaultService = new ClaudeAIService()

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
