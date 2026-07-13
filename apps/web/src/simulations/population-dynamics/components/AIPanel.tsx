import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { usePopulationStore } from '../store/populationStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { generatePopulationChips } from '../ai/PopulationChallenges'
import type { SimulationContext } from '@/types/ai'

export function PopulationAIPanel() {
  const physicsState  = usePopulationStore((s) => s.physicsState)
  const params        = usePopulationStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const context: SimulationContext = {
    simulationId: 'population-dynamics',
    snapshot: physicsState
      ? {
          prey:               physicsState.prey,
          predators:          physicsState.predators,
          time:               physicsState.time,
          equilibriumPrey:    physicsState.equilibriumPrey,
          equilibriumPredator: physicsState.equilibriumPredator,
        }
      : null,
    params: {
      initialPrey:      params.initialPrey,
      initialPredators: params.initialPredators,
      alpha:            params.alpha,
      beta:             params.beta,
      gamma:            params.gamma,
      delta:            params.delta,
      carryingCapacity: params.carryingCapacity,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generatePopulationChips(
    physicsState?.prey ?? params.initialPrey,
    physicsState?.predators ?? params.initialPredators,
    simStatus === 'playing',
  )

  return <AIAssistantPanel context={context} chips={chips} />
}

export function PopulationAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
