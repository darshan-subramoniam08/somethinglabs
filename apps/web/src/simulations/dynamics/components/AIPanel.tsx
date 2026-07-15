import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useDynamicsStore } from '../store/dynamicsStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { generateDynamicsChips } from '../ai/DynamicsChallenges'
import type { SimulationContext } from '@/types/ai'

export function DynamicsAIPanel() {
  const physicsState  = useDynamicsStore((s) => s.physicsState)
  const params        = useDynamicsStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const net = physicsState?.forces.find((f) => f.key === 'net')

  const context: SimulationContext = {
    simulationId: 'dynamics',
    snapshot: physicsState
      ? {
          netForce:     net?.magnitude ?? 0,
          acceleration: physicsState.acceleration,
          velocity:     physicsState.velocity,
          normalForce:  physicsState.normalForce,
          frictionForce: physicsState.frictionForce,
          time:         physicsState.time,
        }
      : null,
    params: {
      mass:         params.mass,
      appliedForce: params.appliedForce,
      forceAngle:   params.forceAngle,
      inclineAngle: params.inclineAngle,
      muStatic:     params.muStatic,
      muKinetic:    params.muKinetic,
      gravity:      params.gravity,
      scenario:     params.scenario,
      frictionMode: physicsState?.frictionMode ?? 'none',
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generateDynamicsChips(params.scenario, params.muStatic > 0, physicsState?.frictionMode ?? 'none', simStatus === 'playing')

  return <AIAssistantPanel context={context} chips={chips} />
}

export function DynamicsAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
