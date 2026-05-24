import { useRef } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/shared/components/ui'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useLabContext } from '../LabContext'
import { formatSci } from '@/lib/math'
import { ModeGate } from '@/shared/components/scientific/ModeGate'

// Peak value tracker — updates in-place each render, no state needed
interface PeakRef {
  omega: number
  torque: number
  energy: number
}

interface ReadoutProps {
  label: string
  value: number
  peak?: number
  unit: string
  color: string
}

function Readout({ label, value, peak, unit, color }: ReadoutProps) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-2xs text-text-muted w-28 shrink-0">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-xs font-medium tabular-nums" style={{ color }}>
          {formatSci(value, 4)}
        </span>
        {peak !== undefined && Math.abs(peak) > 0 && (
          <span className="font-mono text-2xs text-text-muted tabular-nums" title="Peak value">
            ↑{formatSci(Math.abs(peak), 3)}
          </span>
        )}
        <span className="font-mono text-2xs text-text-muted w-14 text-right">{unit}</span>
      </div>
    </div>
  )
}

function Divider() {
  return <div className="border-t border-surface-4/50 my-1" />
}

export function MeasurementPanel() {
  const { physicsState, derived } = useRotationalStore()
  const elapsedTime = useSimulationStore((s) => s.elapsedTime)
  const status = useSimulationStore((s) => s.status)
  const { exportCSV } = useLabContext()

  const peakRef = useRef<PeakRef>({ omega: 0, torque: 0, energy: 0 })

  if (status === 'playing' && derived) {
    peakRef.current.omega   = Math.max(peakRef.current.omega,   Math.abs(physicsState.omega))
    peakRef.current.torque  = Math.max(peakRef.current.torque,  Math.abs(derived.netTorque))
    peakRef.current.energy  = Math.max(peakRef.current.energy,  derived.kineticEnergy)
  }
  if (status === 'idle') {
    peakRef.current = { omega: 0, torque: 0, energy: 0 }
  }

  return (
    <div className="space-y-1">
      {!derived ? (
        <p className="text-2xs text-text-muted text-center py-3">
          Press play to start measurements
        </p>
      ) : (
        <>
          {/* Time */}
          <Readout
            label="Time"
            value={elapsedTime}
            unit="s"
            color="#e6edf3"
          />
          <Divider />

          {/* Always visible */}
          <Readout
            label="ω (ang. velocity)"
            value={physicsState.omega}
            peak={peakRef.current.omega}
            unit="rad/s"
            color="#22d3ee"
          />
          <Readout
            label="θ (ang. position)"
            value={physicsState.theta}
            unit="rad"
            color="#8b5cf6"
          />

          {/* AP mode */}
          <ModeGate from="ap">
            <Divider />
            <Readout
              label="α (ang. acc.)"
              value={derived.angularAcceleration}
              unit="rad/s²"
              color="#ef4444"
            />
            <Readout
              label="τ (net torque)"
              value={derived.netTorque}
              peak={peakRef.current.torque}
              unit="N·m"
              color="#f59e0b"
            />
            <Readout
              label="KE"
              value={derived.kineticEnergy}
              peak={peakRef.current.energy}
              unit="J"
              color="#10b981"
            />
          </ModeGate>

          {/* Engineering mode */}
          <ModeGate from="engineering">
            <Divider />
            <Readout
              label="I (moment)"
              value={derived.momentOfInertia}
              unit="kg·m²"
              color="#8b5cf6"
            />
            <Readout
              label="L (ang. momentum)"
              value={derived.angularMomentum}
              unit="kg·m²/s"
              color="#8b5cf6"
            />
            <Readout
              label="τ_applied"
              value={derived.appliedTorque}
              unit="N·m"
              color="#f59e0b"
            />
            <Readout
              label="τ_friction"
              value={derived.frictionTorque}
              unit="N·m"
              color="#ef4444"
            />
          </ModeGate>
        </>
      )}

      {/* Export — always visible, disabled when no data */}
      <div className="pt-3 mt-1 border-t border-surface-4">
        <Button
          variant="ghost"
          size="sm"
          className="w-full gap-2 text-text-secondary hover:text-text-primary"
          onClick={exportCSV}
          disabled={!derived || elapsedTime === 0}
        >
          <Download size={13} />
          Export CSV
        </Button>
      </div>
    </div>
  )
}
