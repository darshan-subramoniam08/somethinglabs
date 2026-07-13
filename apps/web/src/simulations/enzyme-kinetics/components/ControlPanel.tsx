import { Slider } from '@/shared/components/ui/Slider'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useEnzymeStore } from '../store/enzymeStore'
import type { InhibitorType } from '../engine/EnzymeTypes'
import { cn } from '@/lib/cn'

const PRESETS = [
  { id: 'fast', label: 'Fast Enzyme', kcat: 8.0, km: 0.5 },
  { id: 'slow', label: 'Slow Enzyme', kcat: 0.8, km: 3.0 },
]

const INHIBITORS: { id: InhibitorType; label: string }[] = [
  { id: 'none',           label: 'None' },
  { id: 'competitive',    label: 'Competitive' },
  { id: 'noncompetitive', label: 'Non-comp.' },
]

export function EnzymeControlPanel() {
  const { params, updateParam } = useEnzymeStore()

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Enzyme</p>
        <div className="flex flex-col gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => { updateParam('kcat', p.kcat); updateParam('km', p.km) }}
              className="w-full text-left px-3 py-1.5 rounded-lg border text-2xs font-medium bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40 transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <Slider label="Substrate [S]" value={params.substrateConc} min={0.1} max={10} step={0.1} unit=" mM" color="#34d399" onChange={(v) => updateParam('substrateConc', v)} />
      <Slider label="Enzyme [E]" value={params.enzymeConc} min={0.01} max={1.0} step={0.01} unit=" mM" color="#f59e0b" onChange={(v) => updateParam('enzymeConc', v)} />
      <Slider label="kcat" value={params.kcat} min={0.1} max={10} step={0.1} unit=" /s" color="#22d3ee" onChange={(v) => updateParam('kcat', v)} />
      <Slider label="Km" value={params.km} min={0.1} max={5.0} step={0.1} unit=" mM" color="#8b5cf6" onChange={(v) => updateParam('km', v)} />

      {/* Inhibitors — AP+ */}
      <ModeGate from="ap">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <div>
            <p className="text-2xs text-text-muted mb-1.5">Inhibitor type</p>
            <div className="flex gap-1.5">
              {INHIBITORS.map((inh) => (
                <button
                  key={inh.id}
                  onClick={() => updateParam('inhibitorType', inh.id)}
                  className={cn(
                    'flex-1 px-1.5 py-1.5 rounded-lg border text-2xs font-medium transition-all',
                    params.inhibitorType === inh.id
                      ? 'bg-accent-violet/15 border-accent-violet/40 text-accent-violet'
                      : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40',
                  )}
                >
                  {inh.label}
                </button>
              ))}
            </div>
          </div>
          {params.inhibitorType !== 'none' && (
            <Slider label="Inhibitor [I]" value={params.inhibitorConc} min={0} max={5} step={0.1} unit=" mM" color="#ef4444" onChange={(v) => updateParam('inhibitorConc', v)} />
          )}
        </div>
      </ModeGate>
    </div>
  )
}
