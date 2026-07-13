import { Slider } from '@/shared/components/ui/Slider'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { usePopulationStore } from '../store/populationStore'
import { cn } from '@/lib/cn'

const PRESETS = [
  { id: 'wolves-rabbits', label: 'Wolves & Rabbits', prey: 120, pred: 25, alpha: 1.0, beta: 0.02, gamma: 0.8, delta: 0.015 },
  { id: 'foxes-mice',     label: 'Foxes & Mice',     prey: 200, pred: 15, alpha: 1.4, beta: 0.02, gamma: 0.9, delta: 0.010 },
]

export function PopulationControlPanel() {
  const { params, updateParam } = usePopulationStore()

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Ecosystem</p>
        <div className="flex flex-col gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                updateParam('initialPrey', p.prey)
                updateParam('initialPredators', p.pred)
                updateParam('alpha', p.alpha)
                updateParam('beta', p.beta)
                updateParam('gamma', p.gamma)
                updateParam('delta', p.delta)
              }}
              className={cn(
                'w-full text-left px-3 py-1.5 rounded-lg border text-2xs font-medium transition-all duration-150',
                'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Initial populations */}
      <Slider label="Initial prey" value={params.initialPrey} min={10} max={500} step={5} color="#34d399" onChange={(v) => updateParam('initialPrey', v)} />
      <Slider label="Initial predators" value={params.initialPredators} min={5} max={200} step={5} color="#f87171" onChange={(v) => updateParam('initialPredators', v)} />

      {/* Rate parameters — AP+ */}
      <ModeGate from="ap">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted">Rate parameters</p>
          <Slider label="α  prey birth" value={params.alpha} min={0.1} max={2.0} step={0.05} color="#34d399" onChange={(v) => updateParam('alpha', v)} />
          <Slider label="β  predation" value={params.beta} min={0.001} max={0.05} step={0.001} color="#f59e0b" onChange={(v) => updateParam('beta', v)} />
          <Slider label="γ  predator death" value={params.gamma} min={0.1} max={2.0} step={0.05} color="#f87171" onChange={(v) => updateParam('gamma', v)} />
          <Slider label="δ  predator growth" value={params.delta} min={0.001} max={0.05} step={0.001} color="#22d3ee" onChange={(v) => updateParam('delta', v)} />
        </div>
      </ModeGate>

      {/* Engineering: logistic term + integrator */}
      <ModeGate from="engineering">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <Slider label="Carrying capacity K (0 = off)" value={params.carryingCapacity} min={0} max={1000} step={25} color="#8b5cf6" onChange={(v) => updateParam('carryingCapacity', v)} />
          <div>
            <p className="text-2xs text-text-muted mb-1.5">Integrator</p>
            <div className="flex gap-1.5">
              {(['rk4', 'euler'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => updateParam('integrator', mode)}
                  className={cn(
                    'flex-1 px-2 py-1.5 rounded-lg border text-2xs font-medium uppercase transition-all',
                    params.integrator === mode
                      ? 'bg-accent-violet/15 border-accent-violet/40 text-accent-violet'
                      : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40',
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
            <p className="text-2xs text-text-muted mt-1.5 italic">
              Euler drifts outward on this conservative system; RK4 stays closed.
            </p>
          </div>
        </div>
      </ModeGate>
    </div>
  )
}
