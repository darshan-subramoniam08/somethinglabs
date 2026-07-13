import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useProjectileStore } from '../store/projectileStore'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'

// Module-level time-series buffer (reset when a new launch begins).
const series: Array<{ t: number; height: number; speed: number; vx: number; vy: number }> = []
let lastTime = -1

function useTimeSeries() {
  const st = useProjectileStore((s) => s.physicsState)
  if (st) {
    if (st.time < lastTime - 0.001) series.length = 0   // reset on relaunch
    lastTime = st.time
    const last = series[series.length - 1]
    if (!last || st.time - last.t >= 0.05) {
      series.push({
        t: parseFloat(st.time.toFixed(2)),
        height: parseFloat(st.y.toFixed(2)),
        speed: parseFloat(Math.hypot(st.vx, st.vy).toFixed(2)),
        vx: parseFloat(st.vx.toFixed(2)),
        vy: parseFloat(st.vy.toFixed(2)),
      })
      if (series.length > 1500) series.shift()
    }
  }
  return [...series]
}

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

function Empty({ label }: { label: string }) {
  return (
    <div className="h-[120px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
      <p className="text-2xs text-text-muted">{label}</p>
    </div>
  )
}

export function ProjectileGraphsPanel() {
  const trajectory = useProjectileStore((s) => s.physicsState?.trajectory) ?? []
  const timeSeries = useTimeSeries()

  const trajData = trajectory.map((p) => ({ x: parseFloat(p.x.toFixed(2)), y: parseFloat(p.y.toFixed(2)) }))

  return (
    <div className="space-y-5">
      {/* Trajectory y vs x — always visible, NOT a time series */}
      <ChartFrame title="Trajectory (y vs x)" color="#f59e0b">
        {trajData.length < 2 ? <Empty label="Launch to trace the path…" /> : (
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={trajData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="x" type="number" {...AXIS_PROPS} tickCount={5} tickFormatter={(v: number) => v.toFixed(0)} />
              <YAxis dataKey="y" type="number" {...AXIS_PROPS} tickCount={3} tickFormatter={(v: number) => v.toFixed(0)} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `x=${Number(v).toFixed(1)} m`} />
              <Line type="monotone" dataKey="y" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartFrame>

      {/* Height vs time — AP+ */}
      <ModeGate from="ap">
        <ChartFrame title="Height vs Time" color="#8b5cf6">
          {timeSeries.length < 2 ? <Empty label="Awaiting flight…" /> : (
            <ResponsiveContainer width="100%" height={110}>
              <LineChart data={timeSeries} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
                <Line type="monotone" dataKey="height" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>

      {/* Speed vs time — AP+ */}
      <ModeGate from="ap">
        <ChartFrame title="Speed vs Time" color="#22d3ee">
          {timeSeries.length < 2 ? <Empty label="Awaiting flight…" /> : (
            <ResponsiveContainer width="100%" height={110}>
              <LineChart data={timeSeries} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
                <Line type="monotone" dataKey="speed" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>

      {/* vx & vy vs time — Engineering */}
      <ModeGate from="engineering">
        <ChartFrame title="vₓ and vᵧ vs Time" color="#34d399">
          {timeSeries.length < 2 ? <Empty label="Awaiting flight…" /> : (
            <ResponsiveContainer width="100%" height={110}>
              <LineChart data={timeSeries} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
                <Line type="monotone" dataKey="vx" stroke="#34d399" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="vy" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>
    </div>
  )
}
