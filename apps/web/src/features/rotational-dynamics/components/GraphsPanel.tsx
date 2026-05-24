import { TimeSeriesChart } from '@/shared/graphing'
import { useSimulationStore } from '@/stores/simulationStore'
import { ROTATIONAL_GRAPHS } from '../graphConfigs'
import { ModeGate } from '@/shared/components/scientific/ModeGate'

// Beginner: angular velocity only
// AP+: torque and energy graphs also visible
export function GraphsPanel() {
  const channels = useSimulationStore((s) => s.channels)

  return (
    <div className="space-y-5">
      <TimeSeriesChart
        config={ROTATIONAL_GRAPHS[0]}
        channels={channels}
      />

      <ModeGate from="ap">
        <TimeSeriesChart
          config={ROTATIONAL_GRAPHS[1]}
          channels={channels}
        />
        <TimeSeriesChart
          config={ROTATIONAL_GRAPHS[2]}
          channels={channels}
        />
      </ModeGate>
    </div>
  )
}
