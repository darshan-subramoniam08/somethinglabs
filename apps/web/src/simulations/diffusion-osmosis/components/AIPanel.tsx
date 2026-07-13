import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useDiffusionStore } from '../store/diffusionStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { generateDiffusionChips } from '../ai/DiffusionChallenges'
import type { SimulationContext } from '@/types/ai'

// Builds diffusion-specific AI context reactively and passes it to the shared panel.
export function DiffusionAIPanel() {
  const physicsState  = useDiffusionStore((s) => s.physicsState)
  const params        = useDiffusionStore((s) => s.params)
  const simStatus     = useSimulationStore((s) => s.status)
  const mode          = useUIStore((s) => s.mode)
  const recentActions = useEducationalStore((s) => s.recentActions)

  const context: SimulationContext = {
    simulationId: 'diffusion-osmosis',
    snapshot:     null,  // diffusion uses a custom snapshot shape; AI uses params below
    params: {
      particleCount:       params.particleCount,
      temperature:         params.temperature,
      solutePermeability:  params.solutePermeability,
      solventPermeability: params.solventPermeability,
      concentrationLeft:   physicsState?.concentrationLeft ?? 0,
      concentrationRight:  physicsState?.concentrationRight ?? 0,
    },
    recentActions,
    mode,
    isRunning: simStatus === 'playing',
  }

  const chips = generateDiffusionChips(
    (physicsState?.concentrationLeft ?? 0) - (physicsState?.concentrationRight ?? 0),
    physicsState?.equilibriumReached ?? false,
    physicsState?.netFlux ?? 0,
    simStatus === 'playing',
  )

  return <AIAssistantPanel context={context} chips={chips} />
}

export function DiffusionAIIndicator() {
  return <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
}
