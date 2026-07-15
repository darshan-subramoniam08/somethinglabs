import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDynamicsStore } from '../store/dynamicsStore'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'

function ChartFrame({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
        <p className="text-xs font-semibold text-text-secondary">{title}</p>
      </div>
      {children}
    </div>
  )
}

function Empty() {
  return (
    <div className="h-[110px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
      <p className="text-2xs text-text-muted">Press play to record motion…</p>
    </div>
  )
}

export function DynamicsGraphsPanel() {
  const history = useDynamicsStore((s) => s.physicsState?.history) ?? []

  return (
    <div className="space-y-5">
      <ChartFrame title="Velocity vs Time" color="#22d3ee">
        {history.length < 2 ? <Empty /> : (
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
              <YAxis {...AXIS_PROPS} tickCount={3} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
              <Line type="monotone" dataKey="velocity" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartFrame>

      <ModeGate from="ap">
        <ChartFrame title="Acceleration vs Time" color="#8b5cf6">
          {history.length < 2 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={110}>
              <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
                <Line type="monotone" dataKey="acceleration" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>

      <ModeGate from="ap">
        <ChartFrame title="Position vs Time" color="#f59e0b">
          {history.length < 2 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={110}>
              <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
                <Line type="monotone" dataKey="position" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>
    </div>
  )
}
