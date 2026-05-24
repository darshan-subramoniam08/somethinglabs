import { Panel } from '../components/ui/Panel'
import { TimeSeriesChart } from './TimeSeriesChart'
import { useSimulationStore } from '@/stores/simulationStore'
import type { GraphConfig } from '@/types/ui'

interface GraphPanelProps {
  graphs: GraphConfig[]
  className?: string
}

export function GraphPanel({ graphs, className }: GraphPanelProps) {
  const channels = useSimulationStore((s) => s.channels)

  return (
    <Panel title="Graphs" className={className}>
      <div className="space-y-6">
        {graphs.map((graph) => (
          <TimeSeriesChart key={graph.id} config={graph} channels={channels} />
        ))}
      </div>
    </Panel>
  )
}
