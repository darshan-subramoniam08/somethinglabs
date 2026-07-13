// D5 panel wrappers for Rotational Dynamics
// These adapt the generic shared panels to rotational-dynamics-specific store data.
import { DiagnosticsPanel } from '@/shared/components/scientific/DiagnosticsPanel'
import { TimelineScrubber } from '@/shared/components/scientific/TimelineScrubber'
import { ExperimentComparisonPanel } from '@/shared/components/scientific/ExperimentComparisonPanel'
import { LabNotebookPanel } from '@/shared/components/scientific/LabNotebookPanel'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'

export { DiagnosticsPanel as RotationalDiagnosticsPanel }
export { TimelineScrubber as RotationalTimelineScrubber }
export { IntegratorComparisonPanel as RotationalIntegratorComparison } from './IntegratorComparisonPanel'

export function RotationalExperimentComparison() {
  const params  = useRotationalStore((s) => s.params)
  const derived = useRotationalStore((s) => s.derived)
  const elapsed = useSimulationStore((s) => s.elapsedTime)

  const buildSnapshot = () => ({
    label: `t=${elapsed.toFixed(1)}s`,
    params: {
      mass:   params.mass,
      radius: params.radius,
      force:  params.appliedForce,
      r_force: params.forceRadius,
      friction: params.frictionCoefficient,
    },
    metrics: {
      omega:   useRotationalStore.getState().physicsState.omega,
      KE:      derived?.kineticEnergy ?? 0,
      torque:  derived?.netTorque ?? 0,
      L:       derived?.angularMomentum ?? 0,
    },
  })

  return <ExperimentComparisonPanel buildSnapshot={buildSnapshot} />
}

export function RotationalLabNotebook() {
  const params    = useRotationalStore((s) => s.params)
  const derived   = useRotationalStore((s) => s.derived)
  const status    = useSimulationStore((s) => s.status)
  const mode      = useUIStore((s) => s.mode)
  const recentActions: string[] = []

  const context = {
    simulationId: 'rotational-dynamics',
    snapshot: derived
      ? {
          omega: useRotationalStore.getState().physicsState.omega,
          theta: useRotationalStore.getState().physicsState.theta,
          alpha: derived.angularAcceleration,
          torque: derived.netTorque,
          kineticEnergy: derived.kineticEnergy,
          momentOfInertia: derived.momentOfInertia,
          angularMomentum: derived.angularMomentum,
          frictionTorque: derived.frictionTorque,
          elapsed: useSimulationStore.getState().elapsedTime,
        }
      : null,
    params: {
      mass: params.mass,
      radius: params.radius,
      appliedForce: params.appliedForce,
      forceRadius: params.forceRadius,
      frictionCoefficient: params.frictionCoefficient,
      geometry: params.geometry,
    },
    recentActions,
    mode,
    isRunning: status === 'playing',
  }

  return <LabNotebookPanel context={context} />
}
