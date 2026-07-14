import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { PendulumEngine } from './engine/PendulumEngine'
import { DEFAULT_PARAMS, theoreticalPeriod } from './engine/PendulumTypes'
import { PendulumScene } from './renderer/PendulumScene'
import { PendulumControlPanel } from './components/ControlPanel'
import { PendulumGraphsPanel } from './components/GraphsPanel'
import { PendulumMeasurementPanel } from './components/MeasurementPanel'
import { PendulumAIPanel, PendulumAIIndicator } from './components/AIPanel'
import { PendulumLifecycle } from './LifecycleComponent'
import { PENDULUM_CHALLENGES } from './ai/PendulumChallenges'
import { GuidedExperimentPanel } from '@/shared/components/scientific/GuidedExperimentPanel'
import { usePendulumStore } from './store/pendulumStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

function PendulumGuidedPanel() {
  return <GuidedExperimentPanel challenges={PENDULUM_CHALLENGES} />
}

export const PendulumPlugin: SimulationPlugin = {
  id: 'pendulum',

  metadata: {
    id:          'pendulum',
    title:       'Pendulum & SHM',
    subtitle:    'Simple Harmonic Motion, Energy & Resonance',
    discipline:  'physics',
    icon:        '⏱️',
    description: 'Swing a pendulum and discover why period is independent of mass, when the small-angle formula breaks down, how energy trades between kinetic and potential, and how resonance builds huge oscillations.',
    difficulty:  'introductory',
    tags:        ['physics', 'oscillation', 'pendulum', 'shm', 'energy', 'resonance'],
  },

  createEngine(): AnyEngine {
    return new PendulumEngine(DEFAULT_PARAMS) as unknown as AnyEngine
  },

  SceneComponent:     PendulumScene,
  LifecycleComponent: PendulumLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      { id: 'pend-controls',     title: 'Controls',       component: PendulumControlPanel,   sidebar: 'left',  order: 0, collapsible: false, defaultOpen: true },
      { id: 'pend-experiments',  title: 'Investigations', component: PendulumGuidedPanel,     sidebar: 'left',  order: 1, collapsible: true,  defaultOpen: false },
      { id: 'pend-measurements', title: 'Measurements',   component: PendulumMeasurementPanel, sidebar: 'right', order: 0, collapsible: false, defaultOpen: true },
      { id: 'pend-graphs',       title: 'Graphs',         component: PendulumGraphsPanel,     sidebar: 'right', order: 1, collapsible: false, defaultOpen: true },
      { id: 'pend-ai',           title: 'AI Mentor',      component: PendulumAIPanel,         sidebar: 'right', order: 2, collapsible: true,  defaultOpen: true, variant: 'elevated', HeaderActions: PendulumAIIndicator },
    ]
  },

  getGraphConfigs() { return [] },
  getGuidedExperiments() { return PENDULUM_CHALLENGES },
  getGlossaryEntries() { return [] },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Length, angle, and gravity' },
      { id: 'ap',          label: 'AP Physics',  color: '#22d3ee', description: 'Mass, damping, period formula, energy' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Driven oscillator, resonance, phase portrait' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      { id: 'clock',    label: 'Clock',       description: '1 m pendulum, small swing', params: { length: 0.994, initialAngle: 8, gravity: 9.81 }, recommendedMode: 'beginner' },
      { id: 'largeamp', label: 'Large Swing', description: '60° release — see formula break', params: { length: 1.0, initialAngle: 60 }, recommendedMode: 'ap' },
    ]
  },

  getMisconceptionRules() { return [] },

  buildAIContext(): SimulationContext {
    const { physicsState, params } = usePendulumStore.getState()
    const { status } = useSimulationStore.getState()
    return {
      simulationId: 'pendulum',
      snapshot: physicsState
        ? {
            theta: (physicsState.theta * 180) / Math.PI,
            omega: physicsState.omega,
            time: physicsState.time,
            periodMeasured: physicsState.periodMeasured,
            periodTheory: physicsState.periodTheory,
            totalEnergy: physicsState.energy.total,
          }
        : null,
      params: {
        length:       params.length,
        mass:         params.mass,
        gravity:      params.gravity,
        initialAngle: params.initialAngle,
        damping:      params.damping,
        periodTheory: theoreticalPeriod(params.length, params.gravity),
      },
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips() { return [] },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const eng = engine as unknown as PendulumEngine
    return { theta: (eng.state.theta * 180) / Math.PI, omega: eng.state.omega, energy: eng.state.energy.total }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, physicsState } = usePendulumStore.getState()
    return {
      params: { length: params.length, mass: params.mass, gravity: params.gravity, initialAngle: params.initialAngle },
      metrics: {
        periodTheory: theoreticalPeriod(params.length, params.gravity),
        periodMeasured: physicsState?.periodMeasured ?? 0,
      },
    }
  },

  reset(engine: AnyEngine): void {
    const eng = engine as unknown as PendulumEngine
    const { params } = usePendulumStore.getState()
    eng.reset(params)
    usePendulumStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  applyParams(params: Record<string, number | string>): void {
    const update = usePendulumStore.getState().updateParam as (k: string, v: number | string) => void
    for (const [k, v] of Object.entries(params)) update(k, v)
  },

  exportCSV(engine: AnyEngine): void {
    const eng = engine as unknown as PendulumEngine
    const headers = 'time,theta_rad,omega,ke,pe,total\n'
    const body = eng.state.history.map((r) => `${r.t},${r.theta},${r.omega},${r.ke},${r.pe},${r.total}`).join('\n') + '\n'
    const blob = new Blob([headers + body], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `pendulum-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
