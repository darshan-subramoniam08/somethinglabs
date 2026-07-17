import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useGeneticsStore } from '../store/geneticsStore'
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

export function GeneticsGraphsPanel() {
  const subMode = useGeneticsStore((s) => s.params.subMode)
  const state = useGeneticsStore((s) => s.physicsState)

  if (subMode === 'punnett') {
    const genos = state ? Object.entries(state.punnett.genotypeRatio) : []
    const phenos = state ? Object.entries(state.punnett.phenotypeRatio) : []
    const genoData = genos.map(([k, v]) => ({ name: k, value: v }))
    const phenoData = phenos.map(([k, v]) => ({ name: k.replace(/dom/g, 'D').replace(/rec/g, 'R'), value: v }))
    return (
      <div className="space-y-5">
        <ChartFrame title="Genotype ratio" color="#8b5cf6">
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={genoData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="name" {...AXIS_PROPS} />
              <YAxis {...AXIS_PROPS} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" fill="#8b5cf6" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
        <ChartFrame title="Phenotype ratio" color="#22d3ee">
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={phenoData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="name" {...AXIS_PROPS} />
              <YAxis {...AXIS_PROPS} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="value" fill="#22d3ee" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </div>
    )
  }

  // Hardy-Weinberg
  const history = state?.hw.history ?? []
  const genoData = state ? [
    { name: 'AA', value: state.hw.freqAA },
    { name: 'Aa', value: state.hw.freqAa },
    { name: 'aa', value: state.hw.freqaa },
  ] : []
  const GENO_FILL = ['#3b82f6', '#8b5cf6', '#f59e0b']

  return (
    <div className="space-y-5">
      <ChartFrame title="Allele frequency vs Generation" color="#3b82f6">
        {history.length < 2 ? (
          <div className="h-[130px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
            <p className="text-2xs text-text-muted">Press play to advance generations…</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={130}>
            <LineChart data={history} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="gen" {...AXIS_PROPS} />
              <YAxis {...AXIS_PROPS} domain={[0, 1]} tickCount={3} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v) => `gen ${v}`} />
              <Line type="monotone" dataKey="p" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} name="p (A)" />
              <Line type="monotone" dataKey="q" stroke="#f59e0b" strokeWidth={2} dot={false} isAnimationActive={false} name="q (a)" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </ChartFrame>

      <ModeGate from="ap">
        <ChartFrame title="Genotype frequencies (p²·2pq·q²)" color="#8b5cf6">
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={genoData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis dataKey="name" {...AXIS_PROPS} />
              <YAxis {...AXIS_PROPS} domain={[0, 1]} tickCount={3} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => v.toFixed(3)} />
              <Bar dataKey="value" isAnimationActive={false}>
                {genoData.map((_, i) => <Cell key={i} fill={GENO_FILL[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </ModeGate>
    </div>
  )
}
