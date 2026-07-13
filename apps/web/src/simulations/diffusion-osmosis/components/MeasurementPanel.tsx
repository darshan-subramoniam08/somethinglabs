import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDiffusionStore } from '../store/diffusionStore'
import { useTimelineStore } from '@/stores/timelineStore'
import { MEMBRANE_X } from '../engine/DiffusionTypes'
import { cn } from '@/lib/cn'

function StatRow({
  label,
  value,
  unit = '',
  color,
  dim = false,
}: {
  label: string
  value: string
  unit?: string
  color?: string
  dim?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5 border-b border-surface-4/30 last:border-0">
      <span className={cn('text-2xs text-text-muted', dim && 'opacity-50')}>{label}</span>
      <span
        className="text-xs font-mono font-semibold tabular-nums"
        style={{ color: color ?? '#f0f6fc' }}
      >
        {value}
        {unit && <span className="text-text-muted font-normal ml-1">{unit}</span>}
      </span>
    </div>
  )
}

function ConcentrationBar({
  left,
  right,
  total,
}: {
  left: number
  right: number
  total: number
}) {
  const leftPct  = total > 0 ? (left  / total) * 100 : 50
  const rightPct = total > 0 ? (right / total) * 100 : 50

  return (
    <div className="mt-2">
      <div className="flex justify-between text-2xs text-text-muted mb-1">
        <span>Left</span>
        <span>Right</span>
      </div>
      <div className="h-3 rounded-full bg-surface-3/40 border border-surface-4/40 overflow-hidden flex">
        <div
          className="h-full bg-amber-500/70 transition-all duration-300 rounded-l-full"
          style={{ width: `${leftPct}%` }}
        />
        <div
          className="h-full bg-cyan-500/70 transition-all duration-300 rounded-r-full"
          style={{ width: `${rightPct}%` }}
        />
      </div>
      <div className="flex justify-between text-2xs font-mono text-text-secondary mt-1">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  )
}

export function DiffusionMeasurementPanel() {
  const physicsState  = useDiffusionStore((s) => s.physicsState)
  const params        = useDiffusionStore((s) => s.params)
  const scrubOverride = useTimelineStore((s) => s.scrubOverride)

  if (!physicsState) {
    return (
      <div className="flex flex-col items-center justify-center py-6 gap-2 text-text-muted text-2xs">
        Press play to begin simulation
      </div>
    )
  }

  // Use scrub snapshot values when timeline is being scrubbed
  const concentrationLeft  = scrubOverride?.concLeft  ?? physicsState.concentrationLeft
  const concentrationRight = scrubOverride?.concRight ?? physicsState.concentrationRight
  const netFlux            = scrubOverride?.flux      ?? physicsState.netFlux
  const osmoticPressure    = scrubOverride?.osmotic   ?? physicsState.osmoticPressure
  const { equilibriumReached } = physicsState
  const total    = concentrationLeft + concentrationRight
  const deltaC   = concentrationLeft - concentrationRight
  const ficksFlux = (() => {
    // J = -D * dC/dx (simplified for display)
    const D = 1.38e-23 * params.temperature / (6 * Math.PI * params.viscosity * params.soluteRadius)
    return D * Math.abs(deltaC) / (MEMBRANE_X * 1e-7) * 1e7  // scaled for display
  })()

  return (
    <div className="space-y-3">
      {/* Equilibrium indicator */}
      {equilibriumReached && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-accent-green/8 border border-accent-green/25">
          <div className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
          <span className="text-2xs font-semibold text-accent-green">Equilibrium reached</span>
        </div>
      )}

      {/* Concentration bar */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-1">
          Solute Distribution
        </p>
        <ConcentrationBar left={concentrationLeft} right={concentrationRight} total={total} />
      </div>

      {/* Key quantities */}
      <div>
        <StatRow label="Left [solute]"   value={concentrationLeft.toString()}  color="#f59e0b" />
        <StatRow label="Right [solute]"  value={concentrationRight.toString()} color="#22d3ee" />
        <StatRow label="ΔC"              value={deltaC >= 0 ? `+${deltaC}` : deltaC.toString()} color="#f0f6fc" />
        <StatRow label="Temperature"     value={params.temperature.toString()} unit="K" />
      </div>

      {/* AP+ quantities */}
      <ModeGate from="ap">
        <div className="border-t border-surface-4/40 pt-2">
          <StatRow
            label="Net flux"
            value={netFlux.toFixed(2)}
            unit="crossings/s"
            color="#8b5cf6"
          />
          <StatRow
            label="Osmotic pressure"
            value={osmoticPressure.toExponential(2)}
            unit="Pa"
            color="#a78bfa"
          />
          <StatRow
            label="J (Fick's)"
            value={ficksFlux.toExponential(2)}
            unit="mol/m²s"
            color="#f59e0b"
          />
        </div>
      </ModeGate>

      {/* Engineering: computational stats */}
      <ModeGate from="engineering">
        <div className="border-t border-surface-4/40 pt-2">
          <StatRow label="Particles"    value={physicsState.particles.length.toString()} />
          <StatRow label="Collisions"   value={params.enableCollisions ? 'enabled' : 'off'} />
          <StatRow label="Viscosity"    value={(params.viscosity * 1000).toFixed(1)} unit="mPa·s" />
        </div>
      </ModeGate>
    </div>
  )
}
