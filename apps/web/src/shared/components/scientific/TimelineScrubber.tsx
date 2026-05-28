import { useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Play, Square } from 'lucide-react'
import { useTimelineStore } from '@/stores/timelineStore'
import { useSimulationStore } from '@/stores/simulationStore'

// Renders mini sparkline using SVG path
function Sparkline({ values, color, width, height }: {
  values: number[]
  color: string
  width: number
  height: number
}) {
  if (values.length < 2) return null

  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return `${x},${y}`
  })

  return (
    <svg width={width} height={height} className="absolute inset-0">
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        opacity={0.7}
      />
    </svg>
  )
}

export function TimelineScrubber() {
  const { snapshots, scrubIndex, setScrubIndex } = useTimelineStore()
  const status = useSimulationStore((s) => s.status)
  const trackRef = useRef<HTMLDivElement>(null)

  const isEmpty = snapshots.length < 2

  const scrubTo = useCallback((clientX: number) => {
    if (!trackRef.current || isEmpty) return
    const rect = trackRef.current.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const index = Math.round(ratio * (snapshots.length - 1))
    setScrubIndex(index)
  }, [snapshots.length, isEmpty, setScrubIndex])

  const handleMouseDown = (e: React.MouseEvent) => {
    scrubTo(e.clientX)

    const onMove = (me: MouseEvent) => scrubTo(me.clientX)
    const onUp   = () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
  }

  const exitScrub = () => setScrubIndex(null)

  // Get key labels from first snapshot
  const keys = snapshots[0] ? Object.keys(snapshots[0].values) : []
  const colors = ['#f59e0b', '#22d3ee', '#8b5cf6', '#10b981']

  const currentSnap = scrubIndex !== null ? snapshots[scrubIndex] : snapshots[snapshots.length - 1]
  const thumbRatio = scrubIndex !== null
    ? scrubIndex / Math.max(1, snapshots.length - 1)
    : 1

  return (
    <div className="space-y-3">
      {/* Timeline header */}
      <div className="flex items-center justify-between">
        <span className="text-2xs text-text-muted">
          {isEmpty
            ? 'Run the simulation to record data'
            : `${snapshots.length} snapshots · ${(snapshots[snapshots.length - 1]?.t ?? 0).toFixed(1)} s`}
        </span>
        {scrubIndex !== null && (
          <button
            onClick={exitScrub}
            className="flex items-center gap-1 text-2xs text-accent-cyan hover:text-text-primary transition-colors"
          >
            <Play size={9} />
            Live
          </button>
        )}
      </div>

      {/* Sparklines */}
      {!isEmpty && (
        <div className="relative h-14 rounded-lg bg-surface-3/25 border border-surface-4/40 overflow-hidden">
          {keys.slice(0, 3).map((key, i) => {
            const vals = snapshots.map((s) => s.values[key] ?? 0)
            return (
              <Sparkline
                key={key}
                values={vals}
                color={colors[i % colors.length]}
                width={trackRef.current?.clientWidth ?? 260}
                height={56}
              />
            )
          })}

          {/* Scrub handle overlay */}
          <div
            ref={trackRef}
            className="absolute inset-0 cursor-col-resize"
            onMouseDown={handleMouseDown}
          />

          {/* Thumb position line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/60 pointer-events-none transition-none"
            style={{ left: `${thumbRatio * 100}%` }}
          />

          {/* Scrub mode indicator */}
          {scrubIndex !== null && (
            <div className="absolute top-1 left-1 flex items-center gap-1 bg-surface-2/80 px-1.5 py-0.5 rounded border border-surface-4/60">
              <Square size={7} className="text-accent-amber" />
              <span className="text-2xs text-accent-amber font-semibold">Scrubbing</span>
            </div>
          )}
        </div>
      )}

      {/* Scrub track */}
      {!isEmpty && (
        <div
          ref={!isEmpty && keys.length === 0 ? trackRef : undefined}
          className="flex items-center gap-2"
        >
          <span className="text-2xs text-text-muted font-mono tabular-nums w-10 text-right shrink-0">
            {snapshots[0]?.t.toFixed(1)}s
          </span>
          <div
            className="relative flex-1 h-1.5 rounded-full bg-surface-3/50 cursor-col-resize"
            onMouseDown={handleMouseDown}
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-accent-cyan/40 transition-none"
              style={{ width: `${thumbRatio * 100}%` }}
            />
            <motion.div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-accent-cyan border-2 border-surface-0 shadow-md"
              style={{ left: `${thumbRatio * 100}%`, x: '-50%' }}
              transition={{ type: 'tween', duration: 0 }}
            />
          </div>
          <span className="text-2xs text-text-muted font-mono tabular-nums w-10 shrink-0">
            {(snapshots[snapshots.length - 1]?.t ?? 0).toFixed(1)}s
          </span>
        </div>
      )}

      {/* Snapshot values at scrub position */}
      {currentSnap && (
        <div className="space-y-1">
          <p className="text-2xs text-text-muted">
            t = {currentSnap.t.toFixed(2)} s
            {scrubIndex !== null && <span className="ml-1.5 text-accent-amber">(historical)</span>}
          </p>
          {Object.entries(currentSnap.values).map(([key, val], i) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-2xs text-text-muted">{key}</span>
              <span
                className="text-2xs font-mono font-semibold tabular-nums"
                style={{ color: colors[i % colors.length] }}
              >
                {Number.isFinite(val) ? val.toFixed(3) : '—'}
              </span>
            </div>
          ))}
        </div>
      )}

      {status === 'playing' && scrubIndex !== null && (
        <p className="text-2xs text-text-muted text-center italic">
          Simulation still running — scrubbing shows recorded history
        </p>
      )}
    </div>
  )
}
