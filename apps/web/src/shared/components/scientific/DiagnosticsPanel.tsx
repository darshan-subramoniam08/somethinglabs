import { useSimulationStore } from '@/stores/simulationStore'
import { cn } from '@/lib/cn'

function StatRow({ label, value, mono = false, accent }: {
  label: string
  value: string | number
  mono?: boolean
  accent?: 'cyan' | 'green' | 'violet' | 'amber'
}) {
  const colors: Record<string, string> = {
    cyan:   'text-accent-cyan',
    green:  'text-accent-green',
    violet: 'text-accent-violet',
    amber:  'text-accent-amber',
  }

  return (
    <div className="flex items-center justify-between py-1 border-b border-surface-4/30 last:border-0">
      <span className="text-2xs text-text-muted">{label}</span>
      <span className={cn(
        'text-2xs font-semibold',
        mono && 'font-mono tabular-nums',
        accent ? colors[accent] : 'text-text-secondary',
      )}>
        {value}
      </span>
    </div>
  )
}

export function DiagnosticsPanel() {
  const fps          = useSimulationStore((s) => s.fps)
  const frameCount   = useSimulationStore((s) => s.frameCount)
  const elapsed      = useSimulationStore((s) => s.elapsedTime)
  const diagnostics  = useSimulationStore((s) => s.diagnostics)

  const fpsAccent = fps >= 55 ? 'green' : fps >= 30 ? 'amber' : 'cyan'
  const stepMs = diagnostics.stepTimeMs !== undefined
    ? `${diagnostics.stepTimeMs.toFixed(2)} ms`
    : '—'

  return (
    <div className="space-y-0.5">
      <StatRow label="FPS"              value={fps}                           mono accent={fpsAccent} />
      <StatRow label="Elapsed"          value={`${elapsed.toFixed(2)} s`}     mono />
      <StatRow label="Frames"           value={frameCount.toLocaleString()}   mono />
      <StatRow label="Integrator"       value={diagnostics.integrator ?? '—'}       />
      <StatRow label="Step time"        value={stepMs}                        mono />
      {diagnostics.particleCount !== undefined && (
        <StatRow label="Particles"      value={diagnostics.particleCount.toLocaleString()} mono />
      )}
      {diagnostics.extraLabel && (
        <StatRow label="Info"           value={diagnostics.extraLabel}              />
      )}

      {/* FPS bar */}
      <div className="mt-2 pt-2 border-t border-surface-4/30">
        <div className="flex items-center justify-between mb-1">
          <span className="text-2xs text-text-muted">Frame rate</span>
          <span className="text-2xs text-text-muted">60 fps target</span>
        </div>
        <div className="h-1.5 rounded-full bg-surface-3/50 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, (fps / 60) * 100)}%`,
              backgroundColor: fps >= 55 ? '#10b981' : fps >= 30 ? '#f59e0b' : '#22d3ee',
            }}
          />
        </div>
      </div>
    </div>
  )
}
