import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDiffusionStore } from '../store/diffusionStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_STYLE } from '@/shared/graphing/chartConfig'
import { BOLTZMANN } from '../engine/DiffusionTypes'

const SAMPLE_EVERY = 30  // record a data point every N frames of state updates

// We snapshot concentration history from the store update stream.
// Since we can't use a ring buffer here, we maintain it in module-level memory
// and reset when simulation resets (detected via elapsedTime going back to 0).
const concHistory: Array<{ t: number; left: number; right: number; flux: number }> = []
let lastElapsed = -1

function useConcHistory() {
  const physicsState = useDiffusionStore((s) => s.physicsState)
  const elapsed      = useSimulationStore((s) => s.elapsedTime)
  const frameCount   = useSimulationStore((s) => s.frameCount)

  // Reset history when simulation resets (elapsed goes back to 0)
  if (elapsed < lastElapsed - 0.5) {
    concHistory.length = 0
  }
  lastElapsed = elapsed

  // Sample every SAMPLE_EVERY frames
  if (physicsState && frameCount % SAMPLE_EVERY === 0) {
    concHistory.push({
      t:    parseFloat(elapsed.toFixed(2)),
      left: physicsState.concentrationLeft,
      right: physicsState.concentrationRight,
      flux: parseFloat(physicsState.netFlux.toFixed(3)),
    })
    if (concHistory.length > 500) concHistory.shift()
  }

  return [...concHistory]
}

function SmallChart({
  data,
  title,
  color,
  dataKey,
}: {
  data: object[]
  title: string
  color: string
  dataKey: string | string[]
}) {
  const keys  = Array.isArray(dataKey) ? dataKey : [dataKey]
  const colors = ['#f59e0b', '#22d3ee', '#8b5cf6']

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
        <p className="text-xs font-semibold text-text-secondary">{title}</p>
      </div>
      {data.length < 2 ? (
        <div className="h-[120px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
          <p className="text-2xs text-text-muted">Awaiting data…</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={data} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="t" {...AXIS_PROPS} tickFormatter={(v: number) => v.toFixed(1)} />
            <YAxis {...AXIS_PROPS} tickCount={3} />
            <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v: number) => `t=${v.toFixed(2)}s`} />
            {/* Glow layer */}
            {keys.map((k, i) => (
              <Line
                key={`g-${k}`}
                type="monotone"
                dataKey={k}
                stroke={colors[i % colors.length]}
                strokeWidth={5}
                dot={false}
                isAnimationActive={false}
                legendType="none"
                opacity={0.18}
              />
            ))}
            {/* Core trace */}
            {keys.map((k, i) => (
              <Line
                key={k}
                type="monotone"
                dataKey={k}
                stroke={colors[i % colors.length]}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

const SPEED_BINS = 12

function useSpeedHistogram() {
  const physicsState = useDiffusionStore((s) => s.physicsState)
  const params       = useDiffusionStore((s) => s.params)

  if (!physicsState) return { bins: [], maxBin: 0, mbCurve: [] }

  const speeds = physicsState.particles.map((p) => Math.sqrt(p.vx * p.vx + p.vy * p.vy))
  if (speeds.length === 0) return { bins: [], maxBin: 0, mbCurve: [] }

  const maxSpeed = Math.max(...speeds)
  const binWidth = maxSpeed / SPEED_BINS || 1
  const counts   = new Array(SPEED_BINS).fill(0)
  for (const s of speeds) {
    const idx = Math.min(Math.floor(s / binWidth), SPEED_BINS - 1)
    counts[idx]++
  }

  // Maxwell-Boltzmann: f(v) ∝ v · exp(-mv²/2kT), m=1 (normalized units)
  const kT = BOLTZMANN * params.temperature * 1e20  // scale to match world-unit speeds
  const bins = counts.map((count, i) => {
    const v    = (i + 0.5) * binWidth
    const mb   = v * Math.exp(-v * v / (2 * kT)) * (speeds.length / binWidth) * 0.6
    return { v: v.toFixed(2), count, mb: parseFloat(mb.toFixed(1)) }
  })

  return { bins, maxBin: Math.max(...counts) }
}

function SpeedHistogram() {
  const { bins } = useSpeedHistogram()

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2.5 rounded-full shrink-0 bg-violet-500" />
        <p className="text-xs font-semibold text-text-secondary">Speed Distribution</p>
        <span className="text-2xs text-text-muted ml-auto">Maxwell-Boltzmann</span>
      </div>
      {bins.length < 2 ? (
        <div className="h-[120px] flex items-center justify-center rounded-lg bg-surface-3/20 border border-surface-4/30">
          <p className="text-2xs text-text-muted">Awaiting data…</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={bins} margin={{ top: 4, right: 6, left: -24, bottom: 0 }} barCategoryGap="8%">
            <CartesianGrid {...GRID_PROPS} />
            <XAxis dataKey="v" {...AXIS_PROPS} interval={3} />
            <YAxis {...AXIS_PROPS} tickCount={3} />
            <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v) => `speed=${v}`} />
            <Bar dataKey="count" fill="#8b5cf6" fillOpacity={0.75} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export function DiffusionGraphsPanel() {
  const history = useConcHistory()

  return (
    <div className="space-y-5">
      <SmallChart
        data={history}
        title="Concentration vs Time"
        color="#f59e0b"
        dataKey={['left', 'right']}
      />

      <ModeGate from="ap">
        <SmallChart
          data={history}
          title="Net Flux vs Time"
          color="#8b5cf6"
          dataKey="flux"
        />
      </ModeGate>

      <ModeGate from="engineering">
        <SpeedHistogram />
      </ModeGate>
    </div>
  )
}
