import type { AIService } from './AIService'
import type {
  SimulationContext,
  ExpertiseLevel,
  Explanation,
  Misconception,
  ExperimentSuggestion,
} from '@/types/ai'

// Domain-appropriate hardcoded responses for the Rotational Dynamics Lab.
// Replaced by ClaudeAIService once the AI endpoint is wired.

const ROTATIONAL_EXPLANATIONS: Record<string, Record<ExpertiseLevel, string>> = {
  torque: {
    beginner: 'Torque is the rotational push on an object — like how a door is easier to open when you push farther from the hinge.',
    ap: 'Torque τ = r × F. The magnitude is |r||F|sin(θ), where θ is the angle between the position vector and force. It causes angular acceleration: τ_net = Iα.',
    engineering: 'Net torque equals the time derivative of angular momentum: τ = dL/dt = I(dω/dt) + ω(dI/dt). For fixed I, τ_net = Iα. For variable mass distributions, the second term matters.',
    research: 'In the Lagrangian formulation, torque is the generalized force conjugate to angular coordinates: τ_i = ∂L/∂θ_i − d/dt(∂L/∂θ̇_i).',
  },
}

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export class StubAIService implements AIService {
  async explain(
    phenomenon: string,
    _context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation> {
    await delay(400)
    const body =
      ROTATIONAL_EXPLANATIONS[phenomenon]?.[level] ??
      `This phenomenon (${phenomenon}) is explained differently at each level of understanding. Enable the real AI service to get dynamic explanations.`

    return {
      headline: `What is ${phenomenon}?`,
      body,
      level,
      relatedConcepts: ['angular-momentum', 'moment-of-inertia', 'rotational-energy'],
    }
  }

  async answerWhy(
    question: string,
    _context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<Explanation> {
    await delay(500)
    return {
      headline: question,
      body: `[Stub] At the ${level} level, the "why" behind this phenomenon involves the relationship between applied torque, moment of inertia, and the resulting angular acceleration. Connect the AI service for dynamic explanations.`,
      level,
    }
  }

  async detectMisconception(
    recentActions: string[],
    _context: SimulationContext
  ): Promise<Misconception | null> {
    await delay(200)
    // Stub: flag if user repeatedly increases force without adjusting radius
    const forceOnlyCount = recentActions.filter((a) => a === 'increase-force').length
    if (forceOnlyCount >= 3) {
      return {
        id: 'torque-vs-force',
        description: 'You may be treating torque and force as the same quantity.',
        confidence: 0.6,
        correction: {
          headline: 'Torque depends on both force AND radius',
          body: 'Increasing force increases torque — but so does increasing the radius. τ = r × F. Try applying the same force at different radii and observe the difference in angular acceleration.',
          level: 'beginner',
        },
      }
    }
    return null
  }

  async suggestExperiment(
    _context: SimulationContext,
    level: ExpertiseLevel
  ): Promise<ExperimentSuggestion> {
    await delay(300)
    const suggestions: Record<ExpertiseLevel, ExperimentSuggestion> = {
      beginner: {
        title: 'Double the radius',
        description: 'Try applying the force at twice the radius. Does the disk spin faster or slower?',
        paramChanges: { radius: 2 },
        hypothesis: 'Doubling the radius should double the angular acceleration for the same force.',
      },
      ap: {
        title: 'Moment of inertia comparison',
        description: 'Change the disk to a ring with the same mass. Compare angular acceleration.',
        paramChanges: { geometry: 1 },
        hypothesis: 'A ring has higher moment of inertia than a solid disk (I = MR² vs ½MR²).',
      },
      engineering: {
        title: 'Enable friction',
        description: 'Set friction coefficient to 0.3 and observe energy dissipation over time.',
        paramChanges: { friction: 0.3 },
        hypothesis: 'Friction should cause ω to decay exponentially after the applied torque is removed.',
      },
      research: {
        title: 'Integrator comparison',
        description: 'Switch from RK4 to Euler and observe numerical energy drift over long runs.',
        paramChanges: {},
        hypothesis: 'Euler integration introduces O(dt) error per step; energy should grow spuriously.',
      },
    }
    return suggestions[level]
  }
}
