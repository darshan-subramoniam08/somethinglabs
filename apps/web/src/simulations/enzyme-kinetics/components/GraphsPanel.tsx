import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useEnzymeStore } from '../store/enzymeStore'
import { apparentConstants, michaelisMenten } from '../engine/EnzymeTypes'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'
import { useResearchOverlayStore } from '@/stores/researchOverlayStore'
import { ModelOverlayChart } from '@/shared/components/scientific/ModelOverlayChart'

function ChartFrame({ title, color, note, children }: { title: string; color: string; note?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
        <p className="text-xs font-semibold text-text-secondary">{title}</p>
        {note && <span className="text-2xs text-text-muted ml-auto">{note}</span>}
      </div>
      {children}
    </div>
  )
}

export function EnzymeGraphsPanel() {
  const params  = useEnzymeStore((s) => s.params)
  const history = useEnzymeStore((s) => s.physicsState?.history) ?? []

  const { vmax, km } = apparentConstants(params)

  // v vs [S] — Michaelis-Menten curve (sweep S 0→10 mM)
  const mmCurve = Array.from({ length: 50 }, (_, i) => {
    const s = (i / 49) * 10
    return { s: parseFloat(s.toFixed(2)), v: parseFloat(michaelisMenten(s, vmax, km).toFixed(4)) }
  })

  // Lineweaver-Burk — 1/v vs 1/[S]
  const lbCurve = Array.from({ length: 24 }, (_, i) => {
    const s = 0.4 + (i / 23) * 9.6
    const v = michaelisMenten(s, vmax, km)
    return { invS: parseFloat((1 / s).toFixed(3)), invV: parseFloat((1 / v).toFixed(3)) }
  })

  // Research overlay: rate-vs-[S] data replicated against the live MM model,
  // so RMSE updates as the user adjusts kcat / enzyme / Km.
  const overlay = useResearchOverlayStore((s) => s.activeDataset)
  const showOverlay = overlay?.simulationId === 'enzyme-kinetics'
  const rateModel = (s: number) => michaelisMenten(s, vmax, km)

  return (
    <div className="space-y-5">
      {showOverlay && overlay && <ModelOverlayChart dataset={overlay} model={rateModel} />}

      {/* v vs [S] — always visible */}
      <ChartFrame title="Reaction rate v vs [S]" color="#34d399" note={`Vmax=${vmax.toFixed(2)}`}>
        <ResponsiveContainer width="100%" height={130}>
          <LineChart data={mmCurve} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="s" type="number" {...AXIS_PROPS} tickCount={5} tickFormatter={(v: number) => v.toFixed(0)} />
            <YAxis {...AXIS_PROPS} tickCount={3} />
            <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `[S]=${Number(v).toFixed(1)} mM`} />
            <ReferenceLine y={vmax} stroke="#f59e0b" strokeDasharray="4 3" strokeOpacity={0.6} />
            <ReferenceLine x={km} stroke="#8b5cf6" strokeDasharray="4 3" strokeOpacity={0.5} />
            <Line type="monotone" dataKey="v" stroke="#34d399" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartFrame>

      {/* [S] & [P] vs time — AP+ */}
      <ModeGate from="ap">
        <ChartFrame title="[S] and [P] vs Time" color="#22d3ee">
          {history.length < 2 ? (
            <div className="h-[120px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
              <p className="text-2xs text-text-muted">Run to record time course…</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid {...GRID_PROPS} />
                <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(0)} />
                <YAxis {...AXIS_PROPS} tickCount={3} />
                <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${Number(v).toFixed(1)}s`} />
                <Line type="monotone" dataKey="substrate" stroke="#34d399" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="product" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartFrame>
      </ModeGate>

      {/* Lineweaver-Burk — AP+ */}
      <ModeGate from="ap">
        <ChartFrame title="Lineweaver-Burk  1/v vs 1/[S]" color="#8b5cf6" note={params.inhibitorType !== 'none' ? params.inhibitorType : undefined}>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={lbCurve} margin={{ top: 4, right: 6, left: -20, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="invS" type="number" {...AXIS_PROPS} tickCount={4} tickFormatter={(v: number) => v.toFixed(1)} />
              <YAxis {...AXIS_PROPS} tickCount={3} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `1/[S]=${Number(v).toFixed(2)}`} />
              <Line type="monotone" dataKey="invV" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
      </ModeGate>
    </div>
  )
}
