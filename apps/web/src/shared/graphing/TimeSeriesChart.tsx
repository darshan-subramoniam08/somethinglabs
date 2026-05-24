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

function mergeChannels(
  channels: DataChannel[],
  channelKeys: string[]
): Array<Record<string, number>> {
  const relevant = channels.filter((c) => channelKeys.includes(c.key))
  if (relevant.length === 0) return []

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

  const primaryColor = config.series[0]?.color ?? '#636e7b'

  return (
    <div className={className}>
      {/* Title with colored left-bar indicator */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-0.5 h-3.5 rounded-full shrink-0"
          style={{ backgroundColor: primaryColor }}
        />
        <p className="text-xs font-semibold text-text-secondary tracking-tight">
          {config.title}
        </p>
      </div>

      {data.length === 0 ? (
        <div className="h-[160px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
          <p className="text-2xs text-text-muted">Awaiting data…</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={data} margin={{ top: 4, right: 6, left: -22, bottom: 0 }}>
            <CartesianGrid {...GRID_PROPS} />
            <XAxis
              dataKey="t"
              {...AXIS_PROPS}
              label={{ value: config.xUnit, position: 'insideRight', fill: '#636e7b', fontSize: 9 }}
              tickFormatter={(v: number) => v.toFixed(1)}
            />
            <YAxis
              {...AXIS_PROPS}
              tickCount={4}
              tickFormatter={(v: number) => {
                const abs = Math.abs(v)
                if (abs >= 1000) return `${(v / 1000).toFixed(1)}k`
                if (abs >= 100) return v.toFixed(0)
                if (abs >= 10) return v.toFixed(1)
                return v.toFixed(2)
              }}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              labelStyle={{ color: '#636e7b', marginBottom: 4 }}
              formatter={(value: number, name: string) => {
                const series = config.series.find((s) => s.channelKey === name)
                return [`${value.toFixed(4)}`, series?.label ?? name]
              }}
              labelFormatter={(v: number) => `t = ${v.toFixed(2)} s`}
            />

            {/* Glow halo — wide + transparent, legendType none so it's hidden from legend */}
            {config.series
              .filter((s) => s.visible)
              .map((s) => (
                <Line
                  key={`glow-${s.channelKey}`}
                  type="monotone"
                  dataKey={s.channelKey}
                  stroke={s.color}
                  strokeWidth={6}
                  dot={false}
                  isAnimationActive={false}
                  legendType="none"
                  style={{ opacity: 0.12 }}
                />
              ))}

            {/* Core trace */}
            {config.series
              .filter((s) => s.visible)
              .map((s) => (
                <Line
                  key={s.channelKey}
                  type="monotone"
                  dataKey={s.channelKey}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}

            <Legend
              wrapperStyle={{
                fontSize: 10,
                color: '#636e7b',
                paddingTop: 6,
                fontFamily: 'JetBrains Mono, monospace',
              }}
              formatter={(value: string) => {
                const s = config.series.find((x) => x.channelKey === value)
                return s?.label ?? value
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
