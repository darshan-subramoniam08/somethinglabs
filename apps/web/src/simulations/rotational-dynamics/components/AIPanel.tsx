import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { generateContextChips } from '../ai/RotationalChallenges'
import type { SimulationContext } from '@/types/ai'

// Builds AI context reactively from store subscriptions and renders the panel.
// Lives here (not in SimulationRuntime) so it subscribes to simulation-specific state.
export function RotationalAIPanel() {
  const physicsState = useRotationalStore((s) => s.physicsState)
  const derived      = useRotationalStore((s) => s.derived)
  const params       = useRotationalStore((s) => s.params)
  const simStatus    = useSimulationStore((s) => s.status)
  const elapsedTime  = useSimulationStore((s) => s.elapsedTime)
  const mode         = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const context: SimulationContext = {
    simulationId: 'rotational-dynamics',
    snapshot: derived
      ? {
          omega:           physicsState.omega,
          theta:           physicsState.theta,
          alpha:           derived.angularAcceleration,
          torque:          derived.netTorque,
          kineticEnergy:   derived.kineticEnergy,
          momentOfInertia: derived.momentOfInertia,
          angularMomentum: derived.angularMomentum,
          frictionTorque:  derived.frictionTorque,
          elapsed:         elapsedTime,
        }
      : null,
    params: {
      mass:                params.mass,
      radius:              params.radius,
      appliedForce:        params.appliedForce,
      forceRadius:         params.forceRadius,
      frictionCoefficient: params.frictionCoefficient,
      geometry:            params.geometry,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generateContextChips(
    physicsState.omega,
    derived?.angularAcceleration ?? 0,
    params.frictionCoefficient > 0,
    params.geometry,
    simStatus === 'playing',
  )

  return <AIAssistantPanel context={context} chips={chips} />
}

export function AIMentorIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
