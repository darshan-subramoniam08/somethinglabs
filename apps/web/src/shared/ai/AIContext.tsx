import { createContext, useContext, type ReactNode } from 'react'
import type { AIService } from './AIService'
import { StubAIService } from './StubAIService'

const stub = new StubAIService()
const AIContext = createContext<AIService>(stub)

interface AIProviderProps {
  service?: AIService
  children: ReactNode
}

export function AIProvider({ service = stub, children }: AIProviderProps) {
  return <AIContext.Provider value={service}>{children}</AIContext.Provider>
}

export function useAI(): AIService {
  return useContext(AIContext)
}
