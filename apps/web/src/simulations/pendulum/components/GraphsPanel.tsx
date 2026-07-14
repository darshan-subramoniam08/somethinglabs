import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { usePendulumStore } from '../store/pendulumStore'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'
import { useResearchOverlayStore } from '@/stores/researchOverlayStore'
import { ModelOverlayChart } from '@/shared/components/scientific/ModelOverlayChart'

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
    <div className="h-[120px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
      <p className="text-2xs text-text-muted">Release the pendulum to record…</p>
    </div>
  )
}

export function PendulumGraphsPanel() {
  const history = usePendulumStore((s) => s.physicsState?.history) ?? []
  const params = usePendulumStore((s) => s.params)
  const degHistory = history.map((r) => ({ ...r, thetaDeg: parseFloat(((r.theta * 180) / Math.PI).toFixed(2)) }))

  // Research overlay: period-vs-length data replicated against T = 2π√(L/g),
  // using the live gravity so RMSE updates as the user adjusts it.
  const overlay = useResearchOverlayStore((s) => s.activeDataset)
  const showOverlay = overlay?.simulationId === 'pendulum'
  const periodModel = (length: number) => 2 * Math.PI * Math.sqrt(length / params.gravity)

  return (
    <div className="space-y-5">
      {showOverlay && overlay && <ModelOverlayChart dataset={overlay} model={periodModel} />}

      {/* θ vs time — always */}
      <ChartFrame title="Angle θ vs Time" color="#f59e0b">
        {degHistory.length < 2 ? <Empty /> : (
          <ResponsiveContainer width="100%" height={130}>
            <LineChart data={degHistory} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
              <YAxis {...AXIS_PROPS} tickCount={3} tickFormatter={(v: number) => v.toFixed(0)} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
              <Line type="monotone" dataKey="thetaDeg" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartFrame>

      {/* Energy vs time — AP+ */}
      <ModeGate from="ap">
        <ChartFrame title="Energy vs Time" color="#3b82f6">
          {history.length < 2 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(2)}s`} />
                <Line type="monotone" dataKey="ke" stroke="#3b82f6" strokeWidth={1.5} dot={false} isAnimationActive={false} name="KE" />
                <Line type="monotone" dataKey="pe" stroke="#f59e0b" strokeWidth={1.5} dot={false} isAnimationActive={false} name="PE" />
                <Line type="monotone" dataKey="total" stroke="#34d399" strokeWidth={2} dot={false} isAnimationActive={false} name="Total" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>

      {/* Phase portrait θ vs ω — Engineering */}
      <ModeGate from="engineering">
        <ChartFrame title="Phase Portrait (θ vs ω)" color="#8b5cf6">
          {degHistory.length < 2 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={degHistory} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="thetaDeg" type="number" {...AXIS_PROPS} tickCount={4} tickFormatter={(v: number) => v.toFixed(0)} />
                <YAxis dataKey="omega" type="number" {...AXIS_PROPS} tickCount={3} tickFormatter={(v: number) => v.toFixed(1)} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="omega" stroke="#8b5cf6" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>
    </div>
  )
}
