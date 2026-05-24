import { useRotationalStore } from '../store/rotationalStore'
import { formatSci } from '@/lib/math'
import { ModeGate } from '@/shared/components/scientific/ModeGate'

interface EquationRowProps {
  symbol: string
  formula: string
  value: string
  unit: string
  color: string
}

function EquationRow({ symbol, formula, value, unit, color }: EquationRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 px-2 rounded-lg hover:bg-surface-3/20 transition-colors group border-b border-surface-4/30 last:border-0">
      <div className="flex items-baseline gap-2.5 min-w-0">
        <span className="font-mono text-sm font-bold shrink-0 w-8" style={{ color }}>{symbol}</span>
        <span className="text-2xs text-text-muted font-mono truncate opacity-70 group-hover:opacity-100 transition-opacity">{formula}</span>
      </div>
      <div className="flex items-baseline gap-1.5 shrink-0">
        <span className="font-mono text-xs font-semibold text-text-primary tabular-nums">{value}</span>
        <span className="font-mono text-2xs text-text-muted">{unit}</span>
      </div>
    </div>
  )
}

export function EquationPanel() {
  const params  = useRotationalStore((s) => s.params)
  const derived = useRotationalStore((s) => s.derived)
  const omega   = useRotationalStore((s) => s.physicsState.omega)

  if (!derived) {
    return (
      <div className="flex flex-col items-center justify-center py-5 gap-2">
        <p className="text-2xs text-text-muted text-center">Press play to see live equations</p>
      </div>
    )
  }

  const I = derived.momentOfInertia

  return (
    <div className="space-y-0">
      <EquationRow
        symbol="I"
        formula={params.geometry === 'disk' ? '= ½MR²' : params.geometry === 'ring' ? '= MR²' : '= ¹⁄₁₂ML²'}
        value={formatSci(I, 3)}
        unit="kg·m²"
        color="#8b5cf6"
      />
      <EquationRow
        symbol="τ"
        formula="= r × F"
        value={formatSci(derived.netTorque, 3)}
        unit="N·m"
        color="#f59e0b"
      />
      <EquationRow
        symbol="α"
        formula="= τ / I"
        value={formatSci(derived.angularAcceleration, 3)}
        unit="rad/s²"
        color="#ef4444"
      />
      <EquationRow
        symbol="ω"
        formula="= ∫α dt"
        value={formatSci(omega, 3)}
        unit="rad/s"
        color="#22d3ee"
      />
      <EquationRow
        symbol="L"
        formula="= I·ω"
        value={formatSci(derived.angularMomentum, 3)}
        unit="kg·m²/s"
        color="#8b5cf6"
      />
      <EquationRow
        symbol="KE"
        formula="= ½Iω²"
        value={formatSci(derived.kineticEnergy, 3)}
        unit="J"
        color="#10b981"
      />

      <ModeGate from="engineering">
        <div className="pt-1 mt-1 border-t border-surface-4/50">
          <EquationRow
            symbol="τ_f"
            formula="= −μmgR·sgn(ω)"
            value={formatSci(derived.frictionTorque, 3)}
            unit="N·m"
            color="#ef4444"
          />
        </div>
      </ModeGate>
    </div>
  )
}
