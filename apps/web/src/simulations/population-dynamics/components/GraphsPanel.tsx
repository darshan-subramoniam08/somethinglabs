import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { usePopulationStore } from '../store/populationStore'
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
    <div className="h-[120px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
      <p className="text-2xs text-text-muted">Awaiting data…</p>
    </div>
  )
}

export function PopulationGraphsPanel() {
  const physicsState = usePopulationStore((s) => s.physicsState)
  const params       = usePopulationStore((s) => s.params)
  const history      = physicsState?.history ?? []

  // Growth-rate curve dx/dt vs prey at the current predator level.
  const y = physicsState?.predators ?? params.initialPredators
  const growthCurve = Array.from({ length: 40 }, (_, i) => {
    const x = (i / 39) * (params.carryingCapacity > 0 ? params.carryingCapacity : 400)
    const preyGrowth = params.carryingCapacity > 0
      ? params.alpha * x * (1 - x / params.carryingCapacity)
      : params.alpha * x
    return { x: parseFloat(x.toFixed(1)), rate: parseFloat((preyGrowth - params.beta * x * y).toFixed(2)) }
  })

  return (
    <div className="space-y-5">
      {/* Population vs time — always visible */}
      <ChartFrame title="Population vs Time" color="#34d399">
        {history.length < 2 ? <Empty /> : (
          <ResponsiveContainer width="100%" height={130}>
            <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(0)} />
              <YAxis {...AXIS_PROPS} tickCount={3} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(1)}`} />
              <Line type="monotone" dataKey="prey" stroke="#34d399" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="pred" stroke="#f87171" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartFrame>

      {/* Phase portrait — AP+ */}
      <ModeGate from="ap">
        <ChartFrame title="Phase Portrait (prey vs predator)" color="#22d3ee">
          {history.length < 2 ? <Empty /> : (
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="prey" type="number" {...AXIS_PROPS} tickCount={4} tickFormatter={(v: number) => v.toFixed(0)} />
                <YAxis dataKey="pred" type="number" {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Line type="monotone" dataKey="pred" stroke="#22d3ee" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>

      {/* Growth rate vs population — Engineering */}
      <ModeGate from="engineering">
        <ChartFrame title="Prey growth rate  dx/dt vs x" color="#8b5cf6">
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={growthCurve} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="x" type="number" {...AXIS_PROPS} tickCount={4} tickFormatter={(v: number) => v.toFixed(0)} />
              <YAxis {...AXIS_PROPS} tickCount={3} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `x=${Number(v).toFixed(0)}`} />
              <Line type="monotone" dataKey="rate" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
      </ModeGate>
    </div>
  )
}
