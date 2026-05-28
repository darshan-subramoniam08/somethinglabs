import { BookmarkPlus, X } from 'lucide-react'
import { useExperimentStore, type ExperimentSnapshot } from '@/stores/experimentStore'
import { cn } from '@/lib/cn'

interface ExperimentColumnProps {
  slot: 0 | 1
  snapshot: ExperimentSnapshot | null
  other: ExperimentSnapshot | null
  onSave: () => void
  onClear: () => void
}

function ExperimentColumn({ slot, snapshot, other, onSave, onClear }: ExperimentColumnProps) {
  const label = slot === 0 ? 'Experiment A' : 'Experiment B'
  const accent = slot === 0 ? 'accent-cyan' : 'accent-violet'

  if (!snapshot) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-surface-4/50 bg-surface-3/10 min-h-[80px]">
        <span className={`text-2xs font-semibold text-${accent}/60`}>{label}</span>
        <button
          onClick={onSave}
          className={`flex items-center gap-1.5 text-2xs text-${accent} border border-${accent}/30 bg-${accent}/8 px-3 py-1.5 rounded-lg hover:bg-${accent}/15 transition-all`}
        >
          <BookmarkPlus size={11} />
          Save current
        </button>
      </div>
    )
  }

  const paramKeys  = Object.keys(snapshot.params)
  const metricKeys = Object.keys(snapshot.metrics)

  return (
    <div className="flex-1 rounded-xl border border-surface-4/50 bg-surface-3/15 overflow-hidden">
      <div className={`flex items-center justify-between px-2.5 py-1.5 border-b border-surface-4/40 bg-${accent}/5`}>
        <div>
          <p className={`text-2xs font-bold text-${accent}`}>{label}</p>
          <p className="text-2xs text-text-muted">{snapshot.label}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onSave}
            title="Update slot"
            className="text-2xs text-text-muted hover:text-text-secondary transition-colors"
          >
            <BookmarkPlus size={10} />
          </button>
          <button
            onClick={onClear}
            className="text-2xs text-text-muted hover:text-accent-amber transition-colors"
          >
            <X size={10} />
          </button>
        </div>
      </div>

      <div className="p-2 space-y-2">
        {/* Params */}
        {paramKeys.length > 0 && (
          <div>
            <p className="text-2xs text-text-muted font-semibold mb-1 uppercase tracking-wide">Params</p>
            {paramKeys.map((k) => {
              const val = snapshot.params[k]
              const otherVal = other?.params[k]
              const differs = otherVal !== undefined && otherVal !== val
              return (
                <div key={k} className="flex items-center justify-between py-0.5">
                  <span className="text-2xs text-text-muted truncate max-w-[60%]">{k}</span>
                  <span className={cn(
                    'text-2xs font-mono font-semibold tabular-nums',
                    differs ? 'text-accent-amber' : 'text-text-secondary',
                  )}>
                    {typeof val === 'number' ? val.toFixed(3) : val}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {/* Metrics */}
        {metricKeys.length > 0 && (
          <div>
            <p className="text-2xs text-text-muted font-semibold mb-1 uppercase tracking-wide">Metrics</p>
            {metricKeys.map((k) => {
              const val = snapshot.metrics[k]
              const otherVal = other?.metrics[k]
              const diffPct = otherVal ? ((val - otherVal) / Math.abs(otherVal)) * 100 : null
              return (
                <div key={k} className="flex items-center justify-between py-0.5">
                  <span className="text-2xs text-text-muted truncate max-w-[60%]">{k}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-2xs font-mono font-semibold tabular-nums text-text-secondary">
                      {val.toFixed(3)}
                    </span>
                    {diffPct !== null && Math.abs(diffPct) > 0.5 && (
                      <span className={cn(
                        'text-2xs font-semibold',
                        diffPct > 0 ? 'text-accent-green' : 'text-accent-amber',
                      )}>
                        {diffPct > 0 ? '+' : ''}{diffPct.toFixed(0)}%
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

// This component is generic. Each simulation's plugin should pass `buildSnapshot`.
// Register it as a panel via a simulation-specific wrapper component.
interface ExperimentComparisonPanelProps {
  buildSnapshot: () => Omit<ExperimentSnapshot, 'id' | 'timestamp'>
}

export function ExperimentComparisonPanel({ buildSnapshot }: ExperimentComparisonPanelProps) {
  const { slots, saveSlot, clearSlot } = useExperimentStore()

  const save = (slot: 0 | 1) => {
    const base = buildSnapshot()
    saveSlot(slot, { ...base, id: `exp-${Date.now()}`, timestamp: Date.now() })
  }

  return (
    <div className="space-y-2">
      <p className="text-2xs text-text-muted leading-relaxed">
        Save current state to slots A/B to compare parameters and outcomes side-by-side.
      </p>

      <div className="flex gap-2">
        <ExperimentColumn
          slot={0}
          snapshot={slots[0]}
          other={slots[1]}
          onSave={() => save(0)}
          onClear={() => clearSlot(0)}
        />
        <ExperimentColumn
          slot={1}
          snapshot={slots[1]}
          other={slots[0]}
          onSave={() => save(1)}
          onClear={() => clearSlot(1)}
        />
      </div>

      {slots[0] && slots[1] && (
        <p className="text-2xs text-accent-amber text-center">
          Highlighted values differ between experiments
        </p>
      )}
    </div>
  )
}
