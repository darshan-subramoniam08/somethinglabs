import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from './chartConfig'
import type { GraphConfig } from '@/types/ui'
import type { DataChannel } from '@/types/simulation'

interface TimeSeriesChartProps {
  config: GraphConfig
  channels: DataChannel[]
  className?: string
}

// Merges channels into a single data array keyed by time for Recharts.
// Only processes channels that are requested by the graph config.
function mergeChannels(
  channels: DataChannel[],
  channelKeys: string[]
): Array<Record<string, number>> {
  const relevant = channels.filter((c) => channelKeys.includes(c.key))
  if (relevant.length === 0) return []

  // Use the first visible channel as the time index
  const base = relevant[0].data
  return base.map((pt, i) => {
    const row: Record<string, number> = { t: pt.t }
    for (const ch of relevant) {
      if (ch.data[i]) row[ch.key] = ch.data[i].v
    }
    return row
  })
}

export function TimeSeriesChart({ config, channels, className }: TimeSeriesChartProps) {
  const channelKeys = config.series.filter((s) => s.visible).map((s) => s.channelKey)
  const data = mergeChannels(channels, channelKeys)

  return (
    <div className={className}>
      <p className="text-2xs font-medium text-text-muted uppercase tracking-wider mb-2">
        {config.title}
      </p>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid {...GRID_PROPS} />
          <XAxis
            dataKey="t"
            {...AXIS_PROPS}
            label={{ value: config.xUnit, position: 'insideRight', fill: '#484f58', fontSize: 10 }}
            tickFormatter={(v: number) => v.toFixed(1)}
          />
          <YAxis {...AXIS_PROPS} />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            formatter={(value: number, name: string) => {
              const series = config.series.find((s) => s.channelKey === name)
              return [`${value.toFixed(3)}`, series?.label ?? name]
            }}
          />
          {config.series
            .filter((s) => s.visible)
            .map((s) => (
              <Line
                key={s.channelKey}
                type="monotone"
                dataKey={s.channelKey}
                stroke={s.color}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          <Legend
            wrapperStyle={{ fontSize: 10, color: '#8b949e', paddingTop: 4 }}
            formatter={(value: string) => {
              const s = config.series.find((x) => x.channelKey === value)
              return s?.label ?? value
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
