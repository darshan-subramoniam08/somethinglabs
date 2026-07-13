import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useProjectileStore } from '../store/projectileStore'
import { analyticRange, analyticMaxHeight } from '../engine/ProjectileTypes'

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

export function ProjectileMeasurementPanel() {
  const params = useProjectileStore((s) => s.params)
  const st     = useProjectileStore((s) => s.physicsState)

  const theoryRange  = analyticRange(params.launchSpeed, params.launchAngle, params.gravity)
  const theoryHeight = analyticMaxHeight(params.launchSpeed, params.launchAngle, params.gravity)

  const range  = st?.hasLanded ? st.range : theoryRange
  const speed  = st ? Math.hypot(st.vx, st.vy) : params.launchSpeed

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Stat label={st?.hasLanded ? 'Range (measured)' : 'Range (predicted)'} value={range.toFixed(1)} unit="m" color="#f59e0b" />
        <Stat label="Max height" value={(st?.hasLanded ? st.maxHeight : theoryHeight).toFixed(1)} unit="m" color="#8b5cf6" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Current speed" value={speed.toFixed(1)} unit="m/s" color="#22d3ee" />
        <Stat label="Flight time" value={(st?.hasLanded ? st.flightTime : (2 * params.launchSpeed * Math.sin(params.launchAngle * Math.PI / 180) / params.gravity)).toFixed(2)} unit="s" color="#34d399" />
      </div>

      <ModeGate from="ap">
        <div className="space-y-1.5 border-t border-surface-4/40 pt-2.5">
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted">Kinematics (no drag)</p>
          <p className="text-2xs font-mono text-text-secondary">R = v₀²·sin(2θ)/g = {theoryRange.toFixed(1)} m</p>
          <p className="text-2xs font-mono text-text-secondary">H = v₀²·sin²θ/(2g) = {theoryHeight.toFixed(1)} m</p>
          <p className="text-2xs font-mono text-text-secondary">x = v₀cosθ·t,  y = v₀sinθ·t − ½gt²</p>
          {params.airResistance && (
            <p className="text-2xs text-accent-amber leading-relaxed">
              Air resistance is ON — measured range will fall short of these no-drag predictions.
            </p>
          )}
        </div>
      </ModeGate>

      <ModeGate from="engineering">
        <div className="border-t border-surface-4/40 pt-2.5">
          <p className="text-2xs font-mono text-text-secondary">
            v_terminal = √(2mg/ρCdA) = {Math.sqrt((2 * params.mass * params.gravity) / (params.airDensity * params.dragCoefficient * params.crossSectionArea)).toFixed(1)} m/s
          </p>
        </div>
      </ModeGate>
    </div>
  )
}
