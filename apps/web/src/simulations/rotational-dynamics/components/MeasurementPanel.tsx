import { useRef } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/shared/components/ui'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { useTimelineStore } from '@/stores/timelineStore'
import { useLabContext } from '../LabContext'
import { CHART_COLORS } from '@/shared/graphing/chartConfig'
import { formatSci } from '@/lib/math'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { cn } from '@/lib/cn'

interface PeakRef {
  omega: number
  torque: number
  energy: number
}

interface ReadoutProps {
  label: string
  quantityKey: string     // matches highlightedQuantity in educationalStore
  value: number
  peak?: number
  unit: string
  color: string
}

function Readout({ label, quantityKey, value, peak, unit, color }: ReadoutProps) {
  const { highlightedQuantity, setHighlightedQuantity } = useEducationalStore()
  const isHighlighted = highlightedQuantity === quantityKey

  return (
    <div
      className={cn(
        'flex items-center justify-between py-2 px-2 rounded-lg transition-all duration-150 cursor-default group',
        isHighlighted ? 'bg-surface-3/50' : 'hover:bg-surface-3/20',
      )}
      style={isHighlighted ? { boxShadow: `0 0 0 1px ${color}28, inset 0 0 0 1px ${color}14` } : undefined}
      onMouseEnter={() => setHighlightedQuantity(quantityKey)}
      onMouseLeave={() => setHighlightedQuantity(null)}
    >
      <div className="flex items-center gap-2 w-28 shrink-0">
        <div
          className={cn(
            'w-0.5 h-3.5 rounded-full shrink-0 transition-all duration-150',
            isHighlighted ? 'opacity-100 w-1' : 'opacity-70',
          )}
          style={{ backgroundColor: color }}
        />
        <span
          className={cn(
            'text-2xs font-medium transition-colors duration-150',
            isHighlighted ? 'text-text-secondary' : 'text-text-muted',
          )}
        >
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span
          className={cn(
            'font-mono text-sm font-semibold tabular-nums transition-all duration-150',
            isHighlighted ? 'text-[0.8rem]' : '',
          )}
          style={{ color: isHighlighted ? color : undefined, ...(isHighlighted ? {} : { color }) }}
        >
          {formatSci(value, 4)}
        </span>
        {peak !== undefined && Math.abs(peak) > 0 && (
          <span
            className="font-mono text-2xs text-text-muted tabular-nums opacity-0 group-hover:opacity-100 transition-opacity"
            title="Peak value"
          >
            ↑{formatSci(Math.abs(peak), 3)}
          </span>
        )}
        <span className="font-mono text-2xs text-text-muted w-14 text-right">{unit}</span>
      </div>
    </div>
  )
}

function Divider() {
  return <div className="border-t border-surface-4/40 my-1 mx-2" />
}

export function MeasurementPanel() {
  const { physicsState, derived } = useRotationalStore()
  const elapsedTime    = useSimulationStore((s) => s.elapsedTime)
  const status         = useSimulationStore((s) => s.status)
  const scrubOverride  = useTimelineStore((s) => s.scrubOverride)
  const scrubIndex     = useTimelineStore((s) => s.scrubIndex)
  const { exportCSV }  = useLabContext()

  // Use scrub snapshot values when timeline is being scrubbed
  const displayOmega = scrubOverride?.omega   ?? physicsState.omega
  const displayTheta = scrubOverride?.theta   ?? physicsState.theta
  const displayKE    = scrubOverride?.KE      ?? derived?.kineticEnergy    ?? 0
  const displayL     = scrubOverride?.L       ?? derived?.angularMomentum  ?? 0

  const peakRef = useRef<PeakRef>({ omega: 0, torque: 0, energy: 0 })

  if (status === 'playing' && derived) {
    peakRef.current.omega  = Math.max(peakRef.current.omega,  Math.abs(physicsState.omega))
    peakRef.current.torque = Math.max(peakRef.current.torque, Math.abs(derived.netTorque))
    peakRef.current.energy = Math.max(peakRef.current.energy, derived.kineticEnergy)
  }
  if (status === 'idle') {
    peakRef.current = { omega: 0, torque: 0, energy: 0 }
  }

  return (
    <div className="space-y-0.5">
      {!derived ? (
        <div className="flex flex-col items-center justify-center py-6 gap-2">
          <div className="w-6 h-6 rounded-full border border-surface-5/50 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-text-muted/50" />
          </div>
          <p className="text-2xs text-text-muted text-center">Press play to start measurements</p>
        </div>
      ) : (
        <>
          <Readout quantityKey="time" label="Time" value={elapsedTime} unit="s" color="#adbac7" />
          <Divider />

          <Readout
            quantityKey="omega"
            label="ω ang. velocity"
            value={displayOmega}
            peak={scrubIndex !== null ? undefined : peakRef.current.omega}
            unit="rad/s"
            color={CHART_COLORS.angularVel}
          />
          <Readout
            quantityKey="theta"
            label="θ ang. position"
            value={displayTheta}
            unit="rad"
            color={CHART_COLORS.momentum}
          />

          <ModeGate from="ap">
            <Divider />
            <Readout
              quantityKey="alpha"
              label="α ang. accel."
              value={derived.angularAcceleration}
              unit="rad/s²"
              color={CHART_COLORS.angularAcc}
            />
            <Readout
              quantityKey="tau"
              label="τ net torque"
              value={derived.netTorque}
              peak={peakRef.current.torque}
              unit="N·m"
              color={CHART_COLORS.torque}
            />
            <Readout
              quantityKey="KE"
              label="KE kinetic"
              value={displayKE}
              peak={scrubIndex !== null ? undefined : peakRef.current.energy}
              unit="J"
              color={CHART_COLORS.energy}
            />
          </ModeGate>

          <ModeGate from="engineering">
            <Divider />
            <Readout
              quantityKey="I"
              label="I moment"
              value={derived.momentOfInertia}
              unit="kg·m²"
              color={CHART_COLORS.momentum}
            />
            <Readout
              quantityKey="L"
              label="L ang. momentum"
              value={displayL}
              unit="kg·m²/s"
              color={CHART_COLORS.momentum}
            />
            <Readout
              quantityKey="tau_applied"
              label="τ_applied"
              value={derived.appliedTorque}
              unit="N·m"
              color={CHART_COLORS.torque}
            />
            <Readout
              quantityKey="tau_f"
              label="τ_friction"
              value={derived.frictionTorque}
              unit="N·m"
              color={CHART_COLORS.angularAcc}
            />
          </ModeGate>
        </>
      )}

      <div className="pt-2 mt-1 border-t border-surface-4/50">
        <Button
          variant="ghost"
          size="sm"
          className="w-full gap-2 text-text-muted hover:text-text-primary"
          onClick={exportCSV}
          disabled={!derived || elapsedTime === 0}
        >
          <Download size={12} />
          Export CSV
        </Button>
      </div>
    </div>
  )
}
