import { Slider } from '@/shared/components/ui/Slider'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { usePendulumStore } from '../store/pendulumStore'
import { naturalFrequency } from '../engine/PendulumTypes'

const PRESETS = [
  { id: 'grandfather', label: 'Grandfather Clock', length: 0.994, angle: 10 },
  { id: 'swing',       label: 'Playground Swing',  length: 2.5,   angle: 40 },
]

export function PendulumControlPanel() {
  const { params, updateParam } = usePendulumStore()
  const f0 = naturalFrequency(params.length, params.gravity)

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Presets</p>
        <div className="flex flex-col gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => { updateParam('length', p.length); updateParam('initialAngle', p.angle) }}
              className="w-full text-left px-3 py-1.5 rounded-lg border text-2xs font-medium bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40 transition-all"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <Slider label="Length" value={params.length} min={0.1} max={3.0} step={0.05} unit=" m" color="#22d3ee" onChange={(v) => updateParam('length', v)} />
      <Slider label="Initial angle" value={params.initialAngle} min={1} max={170} step={1} unit="°" color="#f59e0b" onChange={(v) => updateParam('initialAngle', v)} />
      <Slider label="Gravity" value={params.gravity} min={1} max={20} step={0.01} unit=" m/s²" color="#8b5cf6" onChange={(v) => updateParam('gravity', v)} />

      {params.initialAngle > 15 && (
        <p className="text-2xs text-accent-amber leading-relaxed">
          Above ~15°, the small-angle approximation breaks down — the measured period exceeds 2π√(L/g).
        </p>
      )}

      {/* AP: mass + damping */}
      <ModeGate from="ap">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <Slider label="Mass" value={params.mass} min={0.1} max={5.0} step={0.1} unit=" kg" color="#34d399" onChange={(v) => updateParam('mass', v)} />
          <Slider label="Damping b" value={params.damping} min={0} max={2.0} step={0.05} color="#ef4444" onChange={(v) => updateParam('damping', v)} />
        </div>
      </ModeGate>

      {/* Engineering: driven oscillator */}
      <ModeGate from="engineering">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <p className="text-2xs text-text-muted">Resonance frequency f₀ = {f0.toFixed(3)} Hz</p>
          <Slider label="Drive amplitude A" value={params.driveAmplitude} min={0} max={0.5} step={0.01} color="#22d3ee" onChange={(v) => updateParam('driveAmplitude', v)} />
          <Slider label="Drive frequency" value={params.driveFrequency} min={0.1} max={5.0} step={0.05} unit=" Hz" color="#8b5cf6" onChange={(v) => updateParam('driveFrequency', v)} />
        </div>
      </ModeGate>
    </div>
  )
}
