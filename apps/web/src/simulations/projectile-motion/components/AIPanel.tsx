import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useProjectileStore } from '../store/projectileStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { generateProjectileChips } from '../ai/ProjectileChallenges'
import type { SimulationContext } from '@/types/ai'

export function ProjectileAIPanel() {
  const physicsState  = useProjectileStore((s) => s.physicsState)
  const params        = useProjectileStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const context: SimulationContext = {
    simulationId: 'projectile-motion',
    snapshot: physicsState
      ? {
          x:          physicsState.x,
          y:          physicsState.y,
          vx:         physicsState.vx,
          vy:         physicsState.vy,
          time:       physicsState.time,
          maxHeight:  physicsState.maxHeight,
          range:      physicsState.range,
          hasLanded:  physicsState.hasLanded ? 1 : 0,
        }
      : null,
    params: {
      launchAngle:     params.launchAngle,
      launchSpeed:     params.launchSpeed,
      mass:            params.mass,
      gravity:         params.gravity,
      airResistance:   params.airResistance ? 'on' : 'off',
      dragCoefficient: params.dragCoefficient,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generateProjectileChips(params.airResistance, params.gravity, simStatus === 'playing')

  return <AIAssistantPanel context={context} chips={chips} />
}

export function ProjectileAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
