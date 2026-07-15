import { Slider } from '@/shared/components/ui/Slider'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDynamicsStore } from '../store/dynamicsStore'
import { cn } from '@/lib/cn'

export function DynamicsControlPanel() {
  const { params, updateParam } = useDynamicsStore()
  const isAtwood = params.scenario === 'atwood'

  return (
    <div className="space-y-4">
      {/* Engineering: scenario selector */}
      <ModeGate from="engineering">
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Scenario</p>
          <div className="flex gap-1.5">
            {(['block', 'atwood'] as const).map((sc) => (
              <button
                key={sc}
                onClick={() => updateParam('scenario', sc)}
                className={cn('flex-1 px-2 py-1.5 rounded-lg border text-2xs font-medium capitalize transition-all',
                  params.scenario === sc ? 'bg-accent-violet/15 border-accent-violet/40 text-accent-violet' : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40')}
              >
                {sc === 'atwood' ? 'Atwood Machine' : 'Block'}
              </button>
            ))}
          </div>
        </div>
      </ModeGate>

      {/* Masses */}
      <Slider label={isAtwood ? 'Mass m₁' : 'Mass'} value={params.mass} min={0.5} max={10} step={0.1} unit=" kg" color="#f59e0b" onChange={(v) => updateParam('mass', v)} />
      {isAtwood && (
        <Slider label="Mass m₂" value={params.mass2} min={0.5} max={10} step={0.1} unit=" kg" color="#22d3ee" onChange={(v) => updateParam('mass2', v)} />
      )}

      {!isAtwood && (
        <>
          {/* Applied force */}
          <Slider label="Applied force" value={params.appliedForce} min={0} max={60} step={1} unit=" N" color="#22c55e" onChange={(v) => updateParam('appliedForce', v)} />

          {/* AP: force angle, incline, friction */}
          <ModeGate from="ap">
            <div className="space-y-3 border-t border-surface-4/40 pt-3">
              <Slider label="Force angle" value={params.forceAngle} min={-45} max={45} step={1} unit="°" color="#22c55e" onChange={(v) => updateParam('forceAngle', v)} />
              <Slider label="Incline angle" value={params.inclineAngle} min={0} max={45} step={1} unit="°" color="#8b5cf6" onChange={(v) => updateParam('inclineAngle', v)} />
              <div className="border-t border-surface-4/40 pt-3 space-y-3">
                <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted">Friction</p>
                <Slider label="μ static" value={params.muStatic} min={0} max={1.2} step={0.05} color="#ef4444" onChange={(v) => updateParam('muStatic', v)} />
                <Slider label="μ kinetic" value={params.muKinetic} min={0} max={1.2} step={0.05} color="#f59e0b" onChange={(v) => updateParam('muKinetic', v)} />
                {params.muKinetic > params.muStatic && params.muStatic > 0 && (
                  <p className="text-2xs text-accent-amber leading-relaxed">Note: kinetic friction is usually ≤ max static friction.</p>
                )}
              </div>
            </div>
          </ModeGate>
        </>
      )}

      {/* Gravity (AP+) */}
      <ModeGate from="ap">
        <Slider label="Gravity" value={params.gravity} min={1} max={20} step={0.01} unit=" m/s²" color="#8b5cf6" onChange={(v) => updateParam('gravity', v)} />
      </ModeGate>
    </div>
  )
}
