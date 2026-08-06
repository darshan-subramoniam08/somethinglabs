import { useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Panel } from '@/shared/components/ui'
import { TopBar } from '@/shared/components/layout/TopBar'
import { PlaybackControls } from '@/shared/components/scientific/PlaybackControls'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { AIAssistantPanel } from '@/shared/components/scientific/AIAssistantPanel'
import { useSimulationStore } from '@/stores/simulationStore'
import { useUIStore } from '@/stores/uiStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { useAI } from '@/shared/ai/AIContext'
import { useRotationalSimulation } from './hooks/useRotationalSimulation'
import { useRotationalStore } from './store/rotationalStore'
import { LabProvider } from './LabContext'
import { RotationalScene } from './renderer/RotationalScene'
import { ControlPanel } from './components/ControlPanel'
import { EquationPanel } from './components/EquationPanel'
import { MeasurementPanel } from './components/MeasurementPanel'
import { GraphsPanel } from './components/GraphsPanel'
import { GuidedExperimentPanel } from './components/GuidedExperimentPanel'
import { generateContextChips } from './ai/RotationalChallenges'
import type { SimulationContext } from '@/types/ai'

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

// Builds a rich SimulationContext from current store state for AI service calls
function useSimulationContext(): SimulationContext {
  const rotStore = useRotationalStore.getState()
  const simStore = useSimulationStore.getState()
  const mode     = useUIStore.getState().mode
  const actions  = useEducationalStore.getState().recentActions

  const { physicsState, derived, params } = rotStore

  return {
    simulationId: 'rotational-dynamics',
    snapshot: derived
      ? {
          omega:           physicsState.omega,
          theta:           physicsState.theta,
          alpha:           derived.angularAcceleration,
          torque:          derived.netTorque,
          kineticEnergy:   derived.kineticEnergy,
          momentOfInertia: derived.momentOfInertia,
          angularMomentum: derived.angularMomentum,
          frictionTorque:  derived.frictionTorque,
          elapsed:         simStore.elapsedTime,
        }
      : null,
    params: {
      mass:                params.mass,
      radius:              params.radius,
      appliedForce:        params.appliedForce,
      forceRadius:         params.forceRadius,
      frictionCoefficient: params.frictionCoefficient,
      geometry:            params.geometry,
    },
    recentActions: actions,
    mode,
    isRunning: simStore.status === 'playing',
  }
}

// Runs misconception detection periodically when the simulation is active
function useMisconceptionDetector() {
  const ai = useAI()
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    intervalRef.current = setInterval(async () => {
      const status  = useSimulationStore.getState().status
      if (status !== 'playing') return

      const { recentActions, setActiveMisconception, activeMisconception } =
        useEducationalStore.getState()
      if (activeMisconception) return   // don't stack misconception alerts

      const context = {
        simulationId: 'rotational-dynamics',
        snapshot: null,
        params: useRotationalStore.getState().params as unknown as SimulationContext['params'],
        recentActions,
        mode: useUIStore.getState().mode,
        isRunning: true,
      }

      try {
        const m = await ai.detectMisconception(recentActions, context)
        if (m) setActiveMisconception(m)
      } catch {
        // silent — misconception detection is non-critical
      }
    }, 8000)   // check every 8 seconds during active simulation

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [ai])
}

// Tracks educational events when params change
function useActionTracker() {
  const { addAction } = useEducationalStore()
  const prevParamsRef = useRef(useRotationalStore.getState().params)

  useEffect(() => {
    const unsub = useRotationalStore.subscribe((state) => {
      const prev = prevParamsRef.current
      const next = state.params

      if (next.appliedForce !== prev.appliedForce)        addAction('change-force')
      if (next.forceRadius  !== prev.forceRadius)         addAction('change-forceRadius')
      if (next.radius       !== prev.radius)              addAction('change-radius')
      if (next.mass         !== prev.mass)                addAction('change-mass')
      if (next.geometry     !== prev.geometry)            addAction(`change-geometry-${next.geometry}`)
      if (next.frictionCoefficient !== prev.frictionCoefficient) addAction('change-friction')

      prevParamsRef.current = next
    })
    return unsub
  }, [addAction])
}

export function RotationalDynamicsLab() {
  const { engineRef, resetEngine, exportCSV } = useRotationalSimulation()
  const { setActiveSimulation, setStatus, reset: resetStore } = useSimulationStore()
  const { clearActions } = useEducationalStore()

  useEffect(() => {
    setActiveSimulation('rotational-dynamics')
    return () => { resetStore() }
  }, [setActiveSimulation, resetStore])

  // Hook up educational systems
  useMisconceptionDetector()
  useActionTracker()

  const engine = engineRef.current!

  const handlePlay  = () => setStatus('playing')
  const handlePause = () => setStatus('paused')
  const handleStop  = () => setStatus('idle')
  const handleReset = useCallback(() => {
    resetEngine()
    clearActions()
  }, [resetEngine, clearActions])

  // Build context chips for AI panel (from current store snapshots)
  const rotState    = useRotationalStore((s) => s.physicsState)
  const rotDerived  = useRotationalStore((s) => s.derived)
  const rotParams   = useRotationalStore((s) => s.params)
  const simStatus   = useSimulationStore((s) => s.status)

  const contextChips = generateContextChips(
    rotState.omega,
    rotDerived?.angularAcceleration ?? 0,
    rotParams.frictionCoefficient > 0,
    rotParams.geometry,
    simStatus === 'playing',
  )

  // Build SimulationContext inline for AI panel (re-evaluated on render)
  const aiContext = useSimulationContext()

  return (
    <LabProvider exportCSV={exportCSV}>
      <div className="h-screen flex flex-col bg-surface-0 text-text-primary overflow-hidden">
        <TopBar
          simulationName="Rotational Dynamics"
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
          {/* Left sidebar */}
          <motion.aside
            {...SLIDE_LEFT}
            className="w-72 shrink-0 flex flex-col gap-2.5 p-3 overflow-y-scroll bg-surface-1 border-r border-surface-4 h-full"
          >
            <Panel title="Controls" collapsible={false}>
              <ControlPanel />
            </Panel>

            <AnimatePresence>
              <ModeGate from="ap">
                <motion.div key="eq-panel" {...SLIDE_LEFT}>
                  <Panel title="Live Equations" collapsible>
                    <EquationPanel />
                  </Panel>
                </motion.div>
              </ModeGate>
            </AnimatePresence>

            {/* Guided experiments panel */}
            <Panel title="Investigations" collapsible defaultOpen={false}>
              <GuidedExperimentPanel />
            </Panel>
          </motion.aside>

          {/* Canvas */}
          <div className="flex-1 min-w-0 relative bg-surface-0">
            <RotationalScene engine={engine} />
            <div className="absolute top-4 left-4 pointer-events-none">
              <StatusBadge />
            </div>
          </div>

          {/* Right sidebar */}
          <motion.aside
            {...SLIDE_RIGHT}
            className="w-80 shrink-0 flex flex-col gap-2.5 p-3 overflow-y-scroll bg-surface-1 border-l border-surface-4 h-full"
          >
            <Panel title="Measurements">
              <MeasurementPanel />
            </Panel>

            <Panel title="Graphs">
              <GraphsPanel />
            </Panel>

            {/* AI Mentor panel — always visible */}
            <Panel
              title="AI Mentor"
              collapsible
              defaultOpen
              variant="elevated"
              headerActions={
                <div className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
              }
            >
              <AIAssistantPanel context={aiContext} chips={contextChips} />
            </Panel>
          </motion.aside>
        </div>
      </div>
    </LabProvider>
  )
}
