import { useRef, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Square } from 'lucide-react'
import { Panel } from '@/shared/components/ui'
import { TopBar } from '@/shared/components/layout/TopBar'
import { PlaybackControls } from '@/shared/components/scientific/PlaybackControls'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useSimulationStore } from '@/stores/simulationStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { useTimelineStore } from '@/stores/timelineStore'
import { useClassroomStore } from '@/stores/classroomStore'
import { useUIStore } from '@/stores/uiStore'
import type { SimulationPlugin, AnyEngine } from './SimulationPlugin'

const SLIDE_LEFT = {
  initial:    { opacity: 0, x: -10 },
  animate:    { opacity: 1, x: 0 },
  exit:       { opacity: 0, x: -6 },
  transition: { duration: 0.22, ease: 'easeOut' as const },
}

const SLIDE_RIGHT = {
  initial:    { opacity: 0, x: 10 },
  animate:    { opacity: 1, x: 0 },
  exit:       { opacity: 0, x: 6 },
  transition: { duration: 0.22, ease: 'easeOut' as const },
}

function StatusBadge() {
  const status  = useSimulationStore((s) => s.status)
  const elapsed = useSimulationStore((s) => s.elapsedTime)

  const styles = {
    idle:    'bg-surface-3/70 text-text-muted border-surface-4/80',
    playing: 'bg-accent-green/10 text-accent-green border-accent-green/25 shadow-green-glow',
    paused:  'bg-accent-amber/10 text-accent-amber border-accent-amber/25',
  }
  const labels = { idle: 'READY', playing: 'RUNNING', paused: 'PAUSED' }

  const formatTime = (t: number) => {
    const s  = Math.floor(t)
    const ms = Math.floor((t - s) * 100)
    return `${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')} s`
  }

  return (
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-2xs font-bold uppercase tracking-wider backdrop-blur-md transition-all duration-300 ${styles[status]}`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            status === 'playing'
              ? 'bg-accent-green animate-pulse'
              : status === 'paused'
              ? 'bg-accent-amber'
              : 'bg-text-muted'
          }`}
        />
        {labels[status]}
      </span>
      {status !== 'idle' && (
        <span className="font-mono text-xs font-semibold text-text-secondary tabular-nums backdrop-blur-md bg-surface-2/70 px-2.5 py-1 rounded-lg border border-surface-4/60">
          {formatTime(elapsed)}
        </span>
      )}
    </div>
  )
}

function PanelShell({ reg }: { reg: ReturnType<SimulationPlugin['getPanels']>[number] }) {
  const Content = reg.component
  const Actions = reg.HeaderActions

  const panelEl = (
    <Panel
      title={reg.title}
      collapsible={reg.collapsible}
      defaultOpen={reg.defaultOpen}
      variant={reg.variant ?? 'default'}
      headerActions={Actions ? <Actions /> : undefined}
    >
      <Content />
    </Panel>
  )

  if (reg.modeFrom) {
    return (
      <AnimatePresence>
        <ModeGate from={reg.modeFrom}>
          <motion.div key={`${reg.id}-gated`} {...SLIDE_LEFT}>
            {panelEl}
          </motion.div>
        </ModeGate>
      </AnimatePresence>
    )
  }

  return panelEl
}

interface SimulationRuntimeProps {
  plugin: SimulationPlugin
  onBack?: () => void
}

export function SimulationRuntime({ plugin, onBack }: SimulationRuntimeProps) {
  const engineRef = useRef<AnyEngine | null>(null)
  if (!engineRef.current) {
    engineRef.current = plugin.createEngine()
  }
  const engine = engineRef.current

  const { setActiveSimulation, setStatus, reset: resetSimStore } = useSimulationStore()
  const { clearActions }  = useEducationalStore()
  const { record: recordTimeline, clear: clearTimeline, scrubIndex } = useTimelineStore()
  const frameCount = useSimulationStore((s) => s.frameCount)

  useEffect(() => {
    setActiveSimulation(plugin.id)
    // Teacher Mode: always start students in Beginner mode so they aren't
    // dropped into Engineering-level detail by accident.
    if (useClassroomStore.getState().teacherMode) {
      useUIStore.getState().setMode('beginner')
    }
    return () => { resetSimStore(); clearTimeline() }
  }, [plugin.id, setActiveSimulation, resetSimStore, clearTimeline])

  // Record timeline snapshot at ~10 Hz (every 6 frames at 60fps)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const elapsedRef = useMemo(() => ({ value: 0 }), [])
  useEffect(() => {
    if (frameCount > 0 && frameCount % 6 === 0 && plugin.getTimelineSnapshot) {
      const elapsed = useSimulationStore.getState().elapsedTime
      elapsedRef.value = elapsed
      const values = plugin.getTimelineSnapshot(engine)
      recordTimeline(elapsed, values)
    }
  }, [frameCount, plugin, engine, recordTimeline, elapsedRef])

  const handlePlay  = () => setStatus('playing')
  const handlePause = () => setStatus('paused')
  const handleStop  = () => { setStatus('idle') }
  const handleReset = useCallback(() => {
    plugin.reset(engine)
    clearActions()
  }, [plugin, engine, clearActions])

  const allPanels   = plugin.getPanels()
  const leftPanels  = allPanels.filter((p) => p.sidebar === 'left').sort((a, b) => a.order - b.order)
  const rightPanels = allPanels.filter((p) => p.sidebar === 'right').sort((a, b) => a.order - b.order)

  const Lifecycle = plugin.LifecycleComponent
  const Scene     = plugin.SceneComponent

  const content = (
    <div className="h-screen flex flex-col bg-surface-0 text-text-primary overflow-hidden">
      {/* Render-nothing lifecycle effects */}
      <Lifecycle engine={engine} />

      <TopBar
        simulationName={plugin.metadata.title}
        onBack={onBack}
        playbackControls={
          <PlaybackControls
            onPlay={handlePlay}
            onPause={handlePause}
            onStop={handleStop}
            onReset={handleReset}
          />
        }
      />

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left sidebar */}
        <motion.aside
          {...SLIDE_LEFT}
          className="w-72 shrink-0 flex flex-col gap-2.5 p-3 overflow-y-auto min-h-0 bg-surface-1 border-r border-surface-4"
        >
          {leftPanels.map((reg) => (
            <PanelShell key={reg.id} reg={reg} />
          ))}
        </motion.aside>

        {/* Canvas */}
        <div className="flex-1 min-w-0 relative bg-surface-0">
          <Scene engine={engine} />
          <div className="absolute top-4 left-4 pointer-events-none">
            <StatusBadge />
          </div>
          {/* Scrub overlay — dims canvas and shows historical-data warning */}
          {scrubIndex !== null && (
            <div className="absolute inset-0 pointer-events-none bg-surface-0/30 backdrop-blur-[1px] flex items-end justify-center pb-6">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-2/90 border border-accent-amber/40 shadow-lg">
                <Square size={10} className="text-accent-amber fill-accent-amber" />
                <span className="text-2xs font-semibold text-accent-amber tracking-wide">
                  Scrubbing — historical data
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <motion.aside
          {...SLIDE_RIGHT}
          className="w-80 shrink-0 flex flex-col gap-2.5 p-3 overflow-y-auto min-h-0 bg-surface-1 border-l border-surface-4"
        >
          {rightPanels.map((reg) => (
            <PanelShell key={reg.id} reg={reg} />
          ))}
        </motion.aside>
      </div>
    </div>
  )

  if (plugin.ContextProvider) {
    const CtxProvider = plugin.ContextProvider
    return <CtxProvider engine={engine}>{content}</CtxProvider>
  }

  return content
}

// Re-export for convenience
export type { SimulationPlugin, AnyEngine } from './SimulationPlugin'
