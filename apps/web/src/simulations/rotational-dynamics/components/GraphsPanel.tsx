import { TimeSeriesChart } from '@/shared/graphing'
import { useSimulationStore } from '@/stores/simulationStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { ROTATIONAL_GRAPHS } from '../graphConfigs'
import { ModeGate } from '@/shared/components/scientific/ModeGate'

// Maps highlightedQuantity keys → channel keys used in graph series
const QUANTITY_TO_CHANNEL: Record<string, string> = {
  tau:   'torque',
  KE:    'kineticEnergy',
  L:     'angularMomentum',
  alpha: 'alpha',
  omega: 'omega',
}

// Beginner: ω only · AP+: τ, KE, α also · Engineering: L also
export function GraphsPanel() {
  const channels   = useSimulationStore((s) => s.channels)
  const highlighted = useEducationalStore((s) => s.highlightedQuantity)

  const activeChannelKey = highlighted
    ? (QUANTITY_TO_CHANNEL[highlighted] ?? highlighted)
    : undefined

  return (
    <div className="space-y-5">
      <TimeSeriesChart
        config={ROTATIONAL_GRAPHS[0]}
        channels={channels}
        activeChannelKey={activeChannelKey}
      />

      <ModeGate from="ap">
        <TimeSeriesChart
          config={ROTATIONAL_GRAPHS[1]}
          channels={channels}
          activeChannelKey={activeChannelKey}
        />
        <TimeSeriesChart
          config={ROTATIONAL_GRAPHS[2]}
          channels={channels}
          activeChannelKey={activeChannelKey}
        />
        <TimeSeriesChart
          config={ROTATIONAL_GRAPHS[3]}
          channels={channels}
          activeChannelKey={activeChannelKey}
        />
      </ModeGate>

      <ModeGate from="engineering">
        <TimeSeriesChart
          config={ROTATIONAL_GRAPHS[4]}
          channels={channels}
          activeChannelKey={activeChannelKey}
        />
      </ModeGate>
    </div>
  )
}
