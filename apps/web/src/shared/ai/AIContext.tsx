import { createContext, useContext, type ReactNode } from 'react'
import type { AIService } from './AIService'
import { SmartStubAIService } from './SmartStubAIService'

const smart = new SmartStubAIService()
const AIContext = createContext<AIService>(smart)

interface AIProviderProps {
  service?: AIService
  children: ReactNode
}

export function AIProvider({ service = smart, children }: AIProviderProps) {
  return <AIContext.Provider value={service}>{children}</AIContext.Provider>
}

export function useAI(): AIService {
  return useContext(AIContext)
}
