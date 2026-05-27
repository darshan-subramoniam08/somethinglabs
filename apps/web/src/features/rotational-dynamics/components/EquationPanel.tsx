import { useRotationalStore } from '../store/rotationalStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { GlossaryTooltip } from '@/shared/components/scientific/GlossaryTooltip'
import { ROTATIONAL_GLOSSARY } from '../ai/RotationalGlossary'
import { CHART_COLORS } from '@/shared/graphing/chartConfig'
import { formatSci } from '@/lib/math'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { cn } from '@/lib/cn'

interface EquationRowProps {
  symbol: string
  quantityKey: string        // key into highlightedQuantity store
  formula: string
  value: string
  unit: string
  color: string
}

function EquationRow({ symbol, quantityKey, formula, value, unit, color }: EquationRowProps) {
  const { highlightedQuantity, setHighlightedQuantity } = useEducationalStore()
  const isHighlighted = highlightedQuantity === quantityKey
  const glossaryEntry = ROTATIONAL_GLOSSARY[symbol]

  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-3 py-2 px-2 rounded-lg transition-all duration-150 group',
        'border-b border-surface-4/30 last:border-0',
        isHighlighted
          ? 'bg-surface-3/50 border-surface-5/30 shadow-sm'
          : 'hover:bg-surface-3/20',
      )}
      style={isHighlighted ? { boxShadow: `0 0 0 1px ${color}22, inset 0 0 0 1px ${color}11` } : undefined}
      onMouseEnter={() => setHighlightedQuantity(quantityKey)}
      onMouseLeave={() => setHighlightedQuantity(null)}
    >
      <div className="flex items-baseline gap-2.5 min-w-0">
        {/* Symbol with optional glossary tooltip */}
        {glossaryEntry ? (
          <GlossaryTooltip entry={glossaryEntry} side="left">
            <span
              className={cn(
                'font-mono text-sm font-bold shrink-0 w-8 transition-all duration-150',
                isHighlighted && 'drop-shadow-[0_0_6px_currentColor]',
              )}
              style={{ color }}
            >
              {symbol}
            </span>
          </GlossaryTooltip>
        ) : (
          <span
            className={cn(
              'font-mono text-sm font-bold shrink-0 w-8 transition-all duration-150',
              isHighlighted && 'drop-shadow-[0_0_6px_currentColor]',
            )}
            style={{ color }}
          >
            {symbol}
          </span>
        )}
        <span className="text-2xs text-text-muted font-mono truncate opacity-70 group-hover:opacity-100 transition-opacity">
          {formula}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5 shrink-0">
        <span
          className={cn(
            'font-mono text-xs font-semibold text-text-primary tabular-nums transition-all duration-150',
            isHighlighted && 'text-[0.8rem]',
          )}
          style={isHighlighted ? { color } : undefined}
        >
          {value}
        </span>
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
  const inertiaFormula = params.geometry === 'disk'
    ? '= ½MR²'
    : params.geometry === 'ring'
    ? '= MR²'
    : '= ¹⁄₁₂ML²'

  return (
    <div className="space-y-0">
      <EquationRow
        symbol="I"
        quantityKey="I"
        formula={inertiaFormula}
        value={formatSci(I, 3)}
        unit="kg·m²"
        color={CHART_COLORS.momentum}
      />
      <EquationRow
        symbol="τ"
        quantityKey="tau"
        formula="= r × F"
        value={formatSci(derived.netTorque, 3)}
        unit="N·m"
        color={CHART_COLORS.torque}
      />
      <EquationRow
        symbol="α"
        quantityKey="alpha"
        formula="= τ / I"
        value={formatSci(derived.angularAcceleration, 3)}
        unit="rad/s²"
        color={CHART_COLORS.angularAcc}
      />
      <EquationRow
        symbol="ω"
        quantityKey="omega"
        formula="= ∫α dt"
        value={formatSci(omega, 3)}
        unit="rad/s"
        color={CHART_COLORS.angularVel}
      />
      <EquationRow
        symbol="L"
        quantityKey="L"
        formula="= I·ω"
        value={formatSci(derived.angularMomentum, 3)}
        unit="kg·m²/s"
        color={CHART_COLORS.momentum}
      />
      <EquationRow
        symbol="KE"
        quantityKey="KE"
        formula="= ½Iω²"
        value={formatSci(derived.kineticEnergy, 3)}
        unit="J"
        color={CHART_COLORS.energy}
      />

      <ModeGate from="engineering">
        <div className="pt-1 mt-1 border-t border-surface-4/50">
          <EquationRow
            symbol="τ_a"
            quantityKey="tau_applied"
            formula="= r_f × F"
            value={formatSci(derived.appliedTorque, 3)}
            unit="N·m"
            color={CHART_COLORS.torque}
          />
          <EquationRow
            symbol="τ_f"
            quantityKey="tau_f"
            formula="= −μmgR·sgn(ω)"
            value={formatSci(derived.frictionTorque, 3)}
            unit="N·m"
            color={CHART_COLORS.angularAcc}
          />
        </div>
      </ModeGate>

      {/* Legend hint */}
      <p className="text-2xs text-text-muted/60 pt-2 px-2">
        Hover a symbol for definition · Hover to cross-highlight
      </p>
    </div>
  )
}
