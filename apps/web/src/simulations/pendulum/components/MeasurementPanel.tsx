import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { usePendulumStore } from '../store/pendulumStore'
import { theoreticalPeriod } from '../engine/PendulumTypes'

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

export function PendulumMeasurementPanel() {
  const params = usePendulumStore((s) => s.params)
  const st     = usePendulumStore((s) => s.physicsState)

  const theory   = theoreticalPeriod(params.length, params.gravity)
  const measured = st?.periodMeasured ?? 0
  const errPct   = measured > 0 ? ((measured - theory) / theory) * 100 : 0
  const thetaDeg = st ? (st.theta * 180) / Math.PI : params.initialAngle

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Angle θ" value={thetaDeg.toFixed(1)} unit="°" color="#f59e0b" />
        <Stat label="Oscillations" value={(st?.oscillationCount ?? 0).toFixed(0)} color="#34d399" />
      </div>

      <ModeGate from="ap">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Period (theory)" value={theory.toFixed(3)} unit="s" color="#22d3ee" />
          <Stat label="Period (measured)" value={measured > 0 ? measured.toFixed(3) : '—'} unit="s" color="#8b5cf6" />
        </div>
        <p className="text-2xs font-mono text-text-secondary">T = 2π√(L/g) = {theory.toFixed(3)} s</p>
        {measured > 0 && (
          <p className={`text-2xs leading-relaxed ${Math.abs(errPct) > 1 ? 'text-accent-amber' : 'text-accent-green'}`}>
            Measured vs theory: {errPct >= 0 ? '+' : ''}{errPct.toFixed(1)}%
            {Math.abs(errPct) > 1 ? ' — large-angle divergence from the small-angle formula.' : ' — small-angle formula holds.'}
          </p>
        )}
      </ModeGate>

      <ModeGate from="ap">
        <div className="grid grid-cols-3 gap-2 border-t border-surface-4/40 pt-2.5">
          <Stat label="KE" value={(st?.energy.kinetic ?? 0).toFixed(2)} unit="J" color="#3b82f6" />
          <Stat label="PE" value={(st?.energy.potential ?? 0).toFixed(2)} unit="J" color="#f59e0b" />
          <Stat label="Total" value={(st?.energy.total ?? 0).toFixed(2)} unit="J" color="#34d399" />
        </div>
      </ModeGate>
    </div>
  )
}
