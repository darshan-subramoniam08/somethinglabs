import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Panel } from '@/shared/components/ui'
import { TopBar } from '@/shared/components/layout/TopBar'
import { PlaybackControls } from '@/shared/components/scientific/PlaybackControls'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useSimulationStore } from '@/stores/simulationStore'
import { useRotationalSimulation } from './hooks/useRotationalSimulation'
import { LabProvider } from './LabContext'
import { RotationalScene } from './renderer/RotationalScene'
import { ControlPanel } from './components/ControlPanel'
import { EquationPanel } from './components/EquationPanel'
import { MeasurementPanel } from './components/MeasurementPanel'
import { GraphsPanel } from './components/GraphsPanel'

const SLIDE_LEFT = {
  initial:    { opacity: 0, x: -12 },
  animate:    { opacity: 1, x: 0 },
  exit:       { opacity: 0, x: -8 },
  transition: { duration: 0.2, ease: 'easeOut' as const },
}

const SLIDE_RIGHT = {
  initial:    { opacity: 0, x: 12 },
  animate:    { opacity: 1, x: 0 },
  exit:       { opacity: 0, x: 8 },
  transition: { duration: 0.2, ease: 'easeOut' as const },
}

function StatusBadge() {
  const status = useSimulationStore((s) => s.status)
  const elapsed = useSimulationStore((s) => s.elapsedTime)

  const styles = {
    idle:    'bg-surface-3/80 text-text-muted border-surface-4',
    playing: 'bg-accent-green/10 text-accent-green border-accent-green/30',
    paused:  'bg-accent-amber/10 text-accent-amber border-accent-amber/30',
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
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-2xs font-semibold uppercase tracking-wider backdrop-blur-sm ${styles[status]}`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${status === 'playing' ? 'bg-accent-green animate-pulse' : 'bg-current opacity-50'}`}
        />
        {labels[status]}
      </span>
      {status !== 'idle' && (
        <span className="font-mono text-xs text-text-muted backdrop-blur-sm bg-surface-1/60 px-2 py-1 rounded-lg border border-surface-4/50">
          {formatTime(elapsed)}
        </span>
      )}
    </div>
  )
}

export function RotationalDynamicsLab() {
  const { engineRef, resetEngine, exportCSV } = useRotationalSimulation()
  const { setActiveSimulation, setStatus, reset: resetStore } = useSimulationStore()

  useEffect(() => {
    setActiveSimulation('rotational-dynamics')
    return () => { resetStore() }
  }, [setActiveSimulation, resetStore])

  const engine = engineRef.current!

  const handlePlay  = () => setStatus('playing')
  const handlePause = () => setStatus('paused')
  const handleStop  = () => setStatus('idle')
  const handleReset = () => resetEngine()

  return (
    <LabProvider exportCSV={exportCSV}>
      <div className="h-screen flex flex-col bg-surface-0 text-text-primary overflow-hidden">
        <TopBar
          simulationName="Rotational Dynamics Lab"
          playbackControls={
            <PlaybackControls
              onPlay={handlePlay}
              onPause={handlePause}
              onStop={handleStop}
              onReset={handleReset}
            />
          }
        />

        <div className="flex flex-1 overflow-hidden">
          {/* ── Left sidebar ─────────────────────────────── */}
          <motion.aside
            {...SLIDE_LEFT}
            className="w-72 shrink-0 flex flex-col gap-3 p-3 overflow-y-auto bg-surface-1 border-r border-surface-4"
          >
            <Panel title="Controls">
              <ControlPanel />
            </Panel>

            <AnimatePresence>
              <ModeGate from="ap">
                <motion.div key="eq-panel" {...SLIDE_LEFT}>
                  <Panel title="Equations">
                    <EquationPanel />
                  </Panel>
                </motion.div>
              </ModeGate>
            </AnimatePresence>
          </motion.aside>

          {/* ── Canvas ───────────────────────────────────── */}
          <div className="flex-1 min-w-0 relative bg-surface-0">
            <RotationalScene engine={engine} />
            {/* Floating overlays */}
            <div className="absolute top-4 left-4 pointer-events-none">
              <StatusBadge />
            </div>
          </div>

          {/* ── Right sidebar ────────────────────────────── */}
          <motion.aside
            {...SLIDE_RIGHT}
            className="w-80 shrink-0 flex flex-col gap-3 p-3 overflow-y-auto bg-surface-1 border-l border-surface-4"
          >
            <Panel title="Measurements">
              <MeasurementPanel />
            </Panel>

            <Panel title="Graphs">
              <GraphsPanel />
            </Panel>
          </motion.aside>
        </div>
      </div>
    </LabProvider>
  )
}
