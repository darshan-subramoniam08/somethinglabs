import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useEnzymeStore } from '../store/enzymeStore'
import { apparentConstants } from '../engine/EnzymeTypes'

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

export function EnzymeMeasurementPanel() {
  const params = useEnzymeStore((s) => s.params)
  const state  = useEnzymeStore((s) => s.physicsState)
  const { vmax, km } = apparentConstants(params)

  const sat = state ? state.substrateConc / (km + state.substrateConc) : params.substrateConc / (km + params.substrateConc)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Rate v" value={(state?.reactionRate ?? 0).toFixed(3)} unit="mM/s" color="#f59e0b" />
        <Stat label="Saturation" value={(sat * 100).toFixed(0)} unit="%" color="#34d399" />
      </div>

      <ModeGate from="ap">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Vmax (apparent)" value={vmax.toFixed(2)} unit="mM/s" color="#22d3ee" />
          <Stat label="Km (apparent)" value={km.toFixed(2)} unit="mM" color="#8b5cf6" />
        </div>
        {params.inhibitorType !== 'none' && params.inhibitorConc > 0 && (
          <p className="text-2xs text-text-muted leading-relaxed">
            {params.inhibitorType === 'competitive'
              ? 'Competitive inhibitor raises apparent Km; Vmax is unchanged.'
              : 'Non-competitive inhibitor lowers apparent Vmax; Km is unchanged.'}
          </p>
        )}
      </ModeGate>
    </div>
  )
}
