import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useEnzymeStore } from '../store/enzymeStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { apparentConstants } from '../engine/EnzymeTypes'
import { generateEnzymeChips } from '../ai/EnzymeChallenges'
import type { SimulationContext } from '@/types/ai'

export function EnzymeAIPanel() {
  const physicsState  = useEnzymeStore((s) => s.physicsState)
  const params        = useEnzymeStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const { vmax, km } = apparentConstants(params)

  const context: SimulationContext = {
    simulationId: 'enzyme-kinetics',
    snapshot: physicsState
      ? {
          substrate: physicsState.substrateConc,
          product:   physicsState.productConc,
          rate:      physicsState.reactionRate,
          vmax:      physicsState.vmax,
          km:        physicsState.km,
          time:      physicsState.time,
        }
      : null,
    params: {
      substrateConc: params.substrateConc,
      enzymeConc:    params.enzymeConc,
      kcat:          params.kcat,
      km:            params.km,
      vmax,
      apparentKm:    km,
      inhibitorType: params.inhibitorType,
      inhibitorConc: params.inhibitorConc,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generateEnzymeChips(params.inhibitorType, simStatus === 'playing')

  return <AIAssistantPanel context={context} chips={chips} />
}

export function EnzymeAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
