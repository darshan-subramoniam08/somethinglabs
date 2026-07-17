import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useGeneticsStore } from '../store/geneticsStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { generateGeneticsChips } from '../ai/GeneticsChallenges'
import type { SimulationContext } from '@/types/ai'

export function GeneticsAIPanel() {
  const state         = useGeneticsStore((s) => s.physicsState)
  const params        = useGeneticsStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const hasSelection = params.fitnessAA !== 1 || params.fitnessAa !== 1 || params.fitnessaa !== 1

  const context: SimulationContext = {
    simulationId: 'genetics',
    snapshot: state
      ? {
          p:      state.hw.p,
          q:      state.hw.q,
          freqAA: state.hw.freqAA,
          freqAa: state.hw.freqAa,
          freqaa: state.hw.freqaa,
          generation: state.hw.generation,
        }
      : null,
    params: {
      subMode:       params.subMode,
      crossType:     params.crossType,
      parent1:       params.parent1,
      parent2:       params.parent2,
      initialP:      params.initialP,
      fitnessAA:     params.fitnessAA,
      fitnessAa:     params.fitnessAa,
      fitnessaa:     params.fitnessaa,
      mutationRate:  params.mutationRate,
      migrationRate: params.migrationRate,
      populationSize: params.populationSize,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generateGeneticsChips(params.subMode, hasSelection, params.populationSize < 100, simStatus === 'playing')

  return <AIAssistantPanel context={context} chips={chips} />
}

export function GeneticsAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
