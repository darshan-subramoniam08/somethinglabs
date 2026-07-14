import { useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ComposedChart, Line, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { ArrowLeft, AlertTriangle, FlaskConical } from 'lucide-react'
import { datasetById } from '@/content/research'
import { mean, stdDev, linearRegression } from '@/shared/dataAnalysis/stats'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'

export function DatasetDetail() {
  const { datasetId } = useParams<{ datasetId: string }>()
  const navigate = useNavigate()
  const ds = datasetId ? datasetById(datasetId) : undefined

  const numericVars = ds?.variables ?? []
  const twoVars = numericVars.length === 2

  const stats = useMemo(() => {
    if (!ds) return []
    return ds.variables.map((v) => {
      const vals = ds.dataPoints.map((r) => r[v.key])
      return { ...v, mean: mean(vals), sd: stdDev(vals) }
    })
  }, [ds])

  const regression = useMemo(() => {
    if (!ds || !twoVars) return null
    const [xv, yv] = ds.variables
    const x = ds.dataPoints.map((r) => r[xv.key])
    const y = ds.dataPoints.map((r) => r[yv.key])
    return linearRegression(x, y)
  }, [ds, twoVars])

  if (!ds) {
    return (
      <div className="min-h-screen bg-surface-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm font-semibold text-text-primary">Dataset not found</p>
          <button onClick={() => navigate('/research')} className="text-xs text-accent-cyan mt-2">Back to Research Hub</button>
        </div>
      </div>
    )
  }

  const [xv, yv] = ds.variables
  const points = ds.dataPoints.map((r) => ({ x: r[xv.key], y: r[yv.key] }))
  const xs = points.map((p) => p.x)
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const regLine = regression
    ? [{ x: minX, y: regression.slope * minX + regression.intercept }, { x: maxX, y: regression.slope * maxX + regression.intercept }]
    : []

  const simTitle = ds.simulationId && pluginRegistry.has(ds.simulationId) ? pluginRegistry.get(ds.simulationId).metadata.title : null

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary">
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-4">
        <button onClick={() => navigate('/research')} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={14} /> Research Hub
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-text-primary leading-snug">{ds.title}</h1>
          <p className="text-sm text-text-muted mt-2 leading-relaxed">{ds.description}</p>
        </div>

        {/* Attribution / synthetic banner */}
        {ds.isSynthetic ? (
          <div className="flex items-start gap-3 rounded-xl border border-accent-amber/30 bg-accent-amber/8 p-4">
            <AlertTriangle size={16} className="text-accent-amber shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-accent-amber">Synthetic demonstration data — not from a real study</p>
              <p className="text-xs text-text-secondary mt-1">
                These values were generated from the underlying model with added scatter to demonstrate the platform. They must not be cited or presented as real experimental results.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-surface-4 bg-surface-1 p-4">
            <p className="text-2xs uppercase tracking-wide text-text-muted mb-1">Citation & attribution</p>
            {ds.authors.length > 0 && <p className="text-sm text-text-primary">{ds.authors.join(', ')}{ds.year ? ` (${ds.year})` : ''}</p>}
            {ds.institution && <p className="text-xs text-text-muted">{ds.institution}</p>}
            {ds.citation && <p className="text-xs text-text-secondary mt-1.5 font-mono">{ds.citation}</p>}
            {ds.license && <p className="text-2xs text-text-muted mt-1.5">License: {ds.license}</p>}
          </div>
        )}

        {/* Methodology */}
        {ds.methodology && (
          <div>
            <p className="text-2xs uppercase tracking-[0.1em] text-text-muted mb-1.5">Methodology</p>
            <p className="text-xs text-text-secondary leading-relaxed">{ds.methodology}</p>
          </div>
        )}

        {/* Chart */}
        <div className="rounded-2xl border border-surface-4 bg-surface-1 p-4">
          <p className="text-xs font-semibold text-text-secondary mb-3">{yv.label} vs. {xv.label}</p>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart margin={{ top: 8, right: 12, left: -8, bottom: 6 }}>
              <CartesianGrid {...GRID_PROPS} />
              <XAxis type="number" dataKey="x" domain={[minX, maxX]} {...AXIS_PROPS}
                tickFormatter={(v: number) => v.toFixed(1)}
                label={{ value: `${xv.label} (${xv.unit})`, position: 'insideBottom', offset: -4, fontSize: 10, fill: '#64748b' }} />
              <YAxis type="number" {...AXIS_PROPS}
                label={{ value: `${yv.label} (${yv.unit})`, angle: -90, position: 'insideLeft', fontSize: 10, fill: '#64748b' }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `${xv.label}=${Number(v).toFixed(2)} ${xv.unit}`} />
              {regLine.length > 0 && <Line data={regLine} dataKey="y" stroke="#8b5cf6" strokeWidth={2} dot={false} isAnimationActive={false} name="Linear fit" />}
              <Scatter data={points} dataKey="y" fill="#f59e0b" name="Data" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Statistics */}
        <div>
          <p className="text-2xs uppercase tracking-[0.1em] text-text-muted mb-2">Computed statistics</p>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.key} className="rounded-xl border border-surface-4 bg-surface-1 p-3">
                <p className="text-xs font-semibold text-text-primary mb-1">{s.label} <span className="text-text-muted font-normal">({s.unit})</span></p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">mean</span>
                  <span className="font-mono text-text-secondary tabular-nums">{s.mean.toFixed(3)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-muted">std dev</span>
                  <span className="font-mono text-text-secondary tabular-nums">{s.sd.toFixed(3)}</span>
                </div>
              </div>
            ))}
          </div>

          {regression && (
            <div className="rounded-xl border border-accent-violet/25 bg-accent-violet/[0.05] p-3 mt-3">
              <p className="text-xs font-semibold text-accent-violet mb-1">Linear regression</p>
              <p className="text-xs font-mono text-text-secondary">
                {yv.label} = {regression.slope.toFixed(3)}·{xv.label} + {regression.intercept.toFixed(3)}
              </p>
              <p className="text-xs font-mono text-text-secondary mt-0.5">R² = {regression.rSquared.toFixed(4)}</p>
            </div>
          )}
        </div>

        {/* Replicate */}
        {ds.simulationId && pluginRegistry.has(ds.simulationId) && (
          <Link
            to={`/sim/${ds.simulationId}?dataset=${ds.id}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-5 py-2.5 rounded-xl hover:bg-accent-cyan/20 transition-all"
          >
            <FlaskConical size={15} /> Replicate This Study {simTitle ? `in ${simTitle}` : ''}
          </Link>
        )}
      </div>
    </div>
  )
}
