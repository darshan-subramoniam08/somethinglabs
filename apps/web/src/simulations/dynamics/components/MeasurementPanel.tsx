import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDynamicsStore } from '../store/dynamicsStore'
import { atwoodAcceleration, atwoodTension } from '../engine/DynamicsTypes'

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

const MODE_LABEL: Record<string, string> = { none: 'None', static: 'Static (not moving)', kinetic: 'Kinetic (sliding)' }

export function DynamicsMeasurementPanel() {
  const params = useDynamicsStore((s) => s.params)
  const st     = useDynamicsStore((s) => s.physicsState)
  const isAtwood = params.scenario === 'atwood'

  if (isAtwood) {
    const aTheory = atwoodAcceleration(params.mass, params.mass2, params.gravity)
    const tTheory = atwoodTension(params.mass, params.mass2, params.gravity)
    const aNum = st?.acceleration ?? aTheory
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Acceleration" value={Math.abs(aTheory).toFixed(3)} unit="m/s²" color="#8b5cf6" />
          <Stat label="Tension" value={tTheory.toFixed(2)} unit="N" color="#22d3ee" />
        </div>
        <ModeGate from="engineering">
          <div className="space-y-1.5 border-t border-surface-4/40 pt-2.5">
            <p className="text-2xs font-mono text-text-secondary">a = (m₂−m₁)g / (m₁+m₂) = {aTheory.toFixed(3)} m/s²</p>
            <p className="text-2xs font-mono text-text-secondary">T = 2m₁m₂g / (m₁+m₂) = {tTheory.toFixed(2)} N</p>
            <div className="flex items-center justify-between pt-1">
              <span className="text-2xs text-text-muted">Numerical a (simulated)</span>
              <span className="text-2xs font-mono text-accent-cyan">{Math.abs(aNum).toFixed(3)} m/s²</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-2xs text-text-muted">|numerical − analytical|</span>
              <span className="text-2xs font-mono text-accent-green">{Math.abs(Math.abs(aNum) - Math.abs(aTheory)).toExponential(1)}</span>
            </div>
          </div>
        </ModeGate>
      </div>
    )
  }

  const net = st?.forces.find((f) => f.key === 'net')
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Net force" value={(net?.magnitude ?? 0).toFixed(2)} unit="N" color="#8b5cf6" />
        <Stat label="Acceleration" value={(st?.acceleration ?? 0).toFixed(2)} unit="m/s²" color="#22d3ee" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Velocity" value={(st?.velocity ?? 0).toFixed(2)} unit="m/s" color="#f59e0b" />
        <Stat label="Normal force" value={(st?.normalForce ?? 0).toFixed(2)} unit="N" color="#3b82f6" />
      </div>

      <ModeGate from="ap">
        <div className="space-y-2 border-t border-surface-4/40 pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-2xs text-text-muted">Friction mode</span>
            <span className={`text-2xs font-semibold ${st?.frictionMode === 'kinetic' ? 'text-accent-amber' : st?.frictionMode === 'static' ? 'text-accent-cyan' : 'text-text-muted'}`}>
              {MODE_LABEL[st?.frictionMode ?? 'none']}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-2xs text-text-muted">Friction force |f|</span>
            <span className="text-2xs font-mono text-text-secondary">{Math.abs(st?.frictionForce ?? 0).toFixed(2)} N</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-2xs text-text-muted">Max static  μₛN</span>
            <span className="text-2xs font-mono text-text-secondary">{(st?.maxStaticFriction ?? 0).toFixed(2)} N</span>
          </div>
          {st?.frictionMode === 'static' && (st?.maxStaticFriction ?? 0) > 0 && (
            <p className="text-2xs text-accent-cyan leading-relaxed">
              Static: the block stays put until the applied drive exceeds μₛN = {(st?.maxStaticFriction ?? 0).toFixed(2)} N.
            </p>
          )}
        </div>
      </ModeGate>
    </div>
  )
}
