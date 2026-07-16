import type {
  SimulationContext,
  ExpertiseLevel,
  Explanation,
  Misconception,
  ExperimentSuggestion,
} from '@/types/ai'

export type AISource = 'gemini' | 'gemini-cached' | 'stub' | 'offline'

// Why the service fell back to the offline SmartStub tutor.
export type FallbackReason = 'backend_unreachable' | 'no_api_key' | 'rate_limited' | 'offline'

// A single chunk yielded by the streaming generator.
export interface AIStreamChunk {
  delta?: string
  done?: boolean
  headline?: string
  source?: string
  fellBack?: boolean
  reason?: FallbackReason
}

// The contract every AI backend must satisfy.
export interface AIService {
  explain(
    phenomenon: string,
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation>

  answerWhy(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation>

  detectMisconception(
    recentActions: string[],
    context: SimulationContext
  ): Promise<Misconception | null>

  suggestExperiment(
    context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<ExperimentSuggestion>

  // Optional token-by-token streaming. Panels use this when present.
  answerWhyStreaming?(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel
  ): AsyncGenerator<AIStreamChunk>
}
