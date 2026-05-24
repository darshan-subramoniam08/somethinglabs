import type {
  SimulationContext,
  ExpertiseLevel,
  Explanation,
  Misconception,
  ExperimentSuggestion,
} from '@/types/ai'

// The contract every AI backend must satisfy.
// Swap StubAIService → ClaudeAIService with zero component changes.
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
