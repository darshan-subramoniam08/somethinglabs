import { DiagnosticsPanel } from '@/shared/components/scientific/DiagnosticsPanel'
import { TimelineScrubber } from '@/shared/components/scientific/TimelineScrubber'
import { ExperimentComparisonPanel } from '@/shared/components/scientific/ExperimentComparisonPanel'
import { LabNotebookPanel } from '@/shared/components/scientific/LabNotebookPanel'
import { useDiffusionStore } from '../store/diffusionStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'

export { DiagnosticsPanel as DiffusionDiagnosticsPanel }
export { TimelineScrubber as DiffusionTimelineScrubber }

export function DiffusionExperimentComparison() {
  const params       = useDiffusionStore((s) => s.params)
  const physicsState = useDiffusionStore((s) => s.physicsState)
  const elapsed      = useSimulationStore((s) => s.elapsedTime)

  const buildSnapshot = () => ({
    label: `t=${elapsed.toFixed(1)}s`,
    params: {
      particleCount: params.particleCount,
      temperature:   params.temperature,
      solutePerm:    params.solutePermeability,
      solventPerm:   params.solventPermeability,
    },
    metrics: {
      concLeft:   physicsState?.concentrationLeft ?? 0,
      concRight:  physicsState?.concentrationRight ?? 0,
      flux:       physicsState?.netFlux ?? 0,
      osmotic:    physicsState?.osmoticPressure ?? 0,
    },
  })

  return <ExperimentComparisonPanel buildSnapshot={buildSnapshot} />
}

export function DiffusionLabNotebook() {
  const params       = useDiffusionStore((s) => s.params)
  const physicsState = useDiffusionStore((s) => s.physicsState)
  const status       = useSimulationStore((s) => s.status)
  const mode         = useUIStore((s) => s.mode)

  const context = {
    simulationId: 'diffusion-osmosis',
    snapshot:     null,
    params: {
      mass:                params.particleCount,
      radius:              params.soluteRadius,
      appliedForce:        params.temperature,
      forceRadius:         params.solutePermeability,
      frictionCoefficient: params.solventPermeability,
      geometry:            `${physicsState?.concentrationLeft ?? 0} left / ${physicsState?.concentrationRight ?? 0} right`,
    },
    recentActions: [],
    mode,
    isRunning: status === 'playing',
  }

  return <LabNotebookPanel context={context} />
}
