import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { usePendulumStore } from '../store/pendulumStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { theoreticalPeriod } from '../engine/PendulumTypes'
import { generatePendulumChips } from '../ai/PendulumChallenges'
import type { SimulationContext } from '@/types/ai'

export function PendulumAIPanel() {
  const physicsState  = usePendulumStore((s) => s.physicsState)
  const params        = usePendulumStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const context: SimulationContext = {
    simulationId: 'pendulum',
    snapshot: physicsState
      ? {
          theta:          (physicsState.theta * 180) / Math.PI,
          omega:          physicsState.omega,
          time:           physicsState.time,
          periodMeasured: physicsState.periodMeasured,
          periodTheory:   physicsState.periodTheory,
          totalEnergy:    physicsState.energy.total,
        }
      : null,
    params: {
      length:         params.length,
      mass:           params.mass,
      gravity:        params.gravity,
      initialAngle:   params.initialAngle,
      damping:        params.damping,
      periodTheory:   theoreticalPeriod(params.length, params.gravity),
      driveFrequency: params.driveFrequency,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generatePendulumChips(params.initialAngle, params.damping, simStatus === 'playing')

  return <AIAssistantPanel context={context} chips={chips} />
}

export function PendulumAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
