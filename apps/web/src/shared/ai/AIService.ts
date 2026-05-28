import type {
  SimulationContext,
  ExpertiseLevel,
  Explanation,
  Misconception,
  ExperimentSuggestion,
} from '@/types/ai'

export type AISource = 'claude' | 'stub' | 'offline'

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
}

// Extended interface for services that support SSE streaming.
// The panel checks for the presence of this method and uses it when available.
export interface StreamingAIService extends AIService {
  answerWhyStreaming(
    question: string,
    context: SimulationContext,
    level: ExpertiseLevel,
    onChunk: (text: string) => void,
    onComplete: (explanation: Explanation, source: AISource) => void,
    onError: (error: Error) => void,
  ): () => void  // returns cancel function
}
