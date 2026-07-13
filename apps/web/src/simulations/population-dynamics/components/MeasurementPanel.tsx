import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { usePopulationStore } from '../store/populationStore'

function Stat({ label, value, unit, color }: { label: string; value: string; unit?: string; color: string }) {
  return (
    <div className="p-2.5 rounded-xl border border-surface-4/50 bg-surface-3/20">
      <p className="text-2xs text-text-muted">{label}</p>
      <p className="text-sm font-bold font-mono tabular-nums mt-0.5" style={{ color }}>
        {value}<span className="text-2xs text-text-muted font-normal ml-0.5">{unit}</span>
      </p>
    </div>
  )
}

export function PopulationMeasurementPanel() {
  const physicsState = usePopulationStore((s) => s.physicsState)
  const params       = usePopulationStore((s) => s.params)

  const prey = physicsState?.prey ?? params.initialPrey
  const pred = physicsState?.predators ?? params.initialPredators
  const eqPrey = params.delta > 0 ? params.gamma / params.delta : 0
  const eqPred = params.beta  > 0 ? params.alpha / params.beta  : 0

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Prey" value={prey.toFixed(0)} color="#34d399" />
        <Stat label="Predators" value={pred.toFixed(0)} color="#f87171" />
      </div>

      <ModeGate from="ap">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Equilibrium prey  γ/δ" value={eqPrey.toFixed(0)} color="#22d3ee" />
          <Stat label="Equilibrium pred  α/β" value={eqPred.toFixed(0)} color="#22d3ee" />
        </div>
        <p className="text-2xs text-text-muted leading-relaxed">
          The populations orbit around the equilibrium point ({eqPrey.toFixed(0)}, {eqPred.toFixed(0)}).
          Starting far from it produces large-amplitude cycles.
        </p>
      </ModeGate>
    </div>
  )
}
