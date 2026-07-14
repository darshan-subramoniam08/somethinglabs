import { useMemo } from 'react'
import {
  ComposedChart, Line, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { AlertTriangle } from 'lucide-react'
import type { ResearchDataset } from '@/content/types'
import { rmse } from '@/shared/dataAnalysis/stats'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'

// Generic "model vs. measured" overlay: draws a simulation's live model curve
// (from `model`) with the dataset's measured points scattered on top, plus a live
// RMSE readout. Adding overlay support to a new simulation = pass its model fn.
export function ModelOverlayChart({
  dataset,
  model,
}: {
  dataset: ResearchDataset
  model: (x: number) => number
}) {
  const [xVar, yVar] = dataset.variables

  const { points, curve, err, minX, maxX } = useMemo(() => {
    const pts = dataset.dataPoints.map((r) => ({ x: r[xVar.key], y: r[yVar.key] }))
    const xs = pts.map((p) => p.x)
    const lo = Math.min(...xs)
    const hi = Math.max(...xs)
    const line = Array.from({ length: 48 }, (_, i) => {
      const x = lo + (i / 47) * (hi - lo)
      return { x: parseFloat(x.toFixed(4)), y: parseFloat(model(x).toFixed(4)) }
    })
    const predicted = pts.map((p) => model(p.x))
    const actual = pts.map((p) => p.y)
    return { points: pts, curve: line, err: rmse(predicted, actual), minX: lo, maxX: hi }
  }, [dataset, model, xVar.key, yVar.key])

  return (
    <div className="rounded-xl border border-accent-cyan/25 bg-accent-cyan/[0.04] p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2.5 rounded-full shrink-0 bg-accent-cyan" />
          <p className="text-xs font-semibold text-text-secondary">Model vs. Measured Data</p>
        </div>
        {dataset.isSynthetic && (
          <span className="inline-flex items-center gap-1 text-2xs text-accent-amber border border-accent-amber/30 bg-accent-amber/10 rounded px-1.5 py-0.5">
            <AlertTriangle size={9} /> Synthetic
          </span>
        )}
      </div>

      <ResponsiveContainer width="100%" height={150}>
        <ComposedChart margin={{ top: 6, right: 8, left: -20, bottom: 2 }}>
          <CartesianGrid {...GRID_PROPS} />
          <XAxis
            type="number" dataKey="x" domain={[minX, maxX]} {...AXIS_PROPS}
            tickFormatter={(v: number) => v.toFixed(1)}
            label={{ value: `${xVar.label} (${xVar.unit})`, position: 'insideBottom', offset: -2, fontSize: 9, fill: '#64748b' }}
          />
          <YAxis type="number" {...AXIS_PROPS} tickCount={4} />
          <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `${xVar.label}=${Number(v).toFixed(2)} ${xVar.unit}`} />
          {/* Simulation model curve */}
          <Line data={curve} dataKey="y" stroke="#22d3ee" strokeWidth={2} dot={false} isAnimationActive={false} name="Simulation" />
          {/* Measured data points */}
          <Scatter data={points} dataKey="y" fill="#f59e0b" name="Measured" />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-surface-4/40">
        <div className="flex items-center gap-3 text-2xs text-text-muted">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-0.5 rounded bg-accent-cyan" /> Simulation</span>
          <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-accent-amber" /> Measured</span>
        </div>
        <p className="text-2xs font-mono text-text-secondary">
          Simulated vs. measured: <span className="text-accent-cyan font-semibold">RMSE = {err.toFixed(3)} {yVar.unit}</span>
        </p>
      </div>
    </div>
  )
}
