import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { PopulationEngine } from './engine/PopulationEngine'
import { DEFAULT_PARAMS } from './engine/PopulationTypes'
import { PopulationScene } from './renderer/PopulationScene'
import { PopulationControlPanel } from './components/ControlPanel'
import { PopulationGraphsPanel } from './components/GraphsPanel'
import { PopulationMeasurementPanel } from './components/MeasurementPanel'
import { PopulationAIPanel, PopulationAIIndicator } from './components/AIPanel'
import { PopulationLifecycle } from './LifecycleComponent'
import { POPULATION_CHALLENGES } from './ai/PopulationChallenges'
import { GuidedExperimentPanel } from '@/shared/components/scientific/GuidedExperimentPanel'
import { usePopulationStore } from './store/populationStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

function PopulationGuidedPanel() {
  return <GuidedExperimentPanel challenges={POPULATION_CHALLENGES} />
}

export const PopulationDynamicsPlugin: SimulationPlugin = {
  id: 'population-dynamics',

  metadata: {
    id:          'population-dynamics',
    title:       'Population Dynamics',
    subtitle:    'Predator-Prey Cycles & the Lotka-Volterra Model',
    discipline:  'biology',
    icon:        '🐺',
    description: 'Explore how predator and prey populations rise and fall in coupled cycles. Discover equilibrium points, phase lag, and the counterintuitive paradoxes of ecosystem dynamics.',
    difficulty:  'intermediate',
    tags:        ['biology', 'ecology', 'lotka-volterra', 'predator-prey', 'differential-equations'],
  },

  createEngine(): AnyEngine {
    return new PopulationEngine(DEFAULT_PARAMS) as unknown as AnyEngine
  },

  SceneComponent:     PopulationScene,
  LifecycleComponent: PopulationLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      { id: 'pop-controls',     title: 'Controls',       component: PopulationControlPanel,   sidebar: 'left',  order: 0, collapsible: false, defaultOpen: true },
      { id: 'pop-experiments',  title: 'Investigations', component: PopulationGuidedPanel,     sidebar: 'left',  order: 1, collapsible: true,  defaultOpen: false },
      { id: 'pop-measurements', title: 'Measurements',   component: PopulationMeasurementPanel, sidebar: 'right', order: 0, collapsible: false, defaultOpen: true },
      { id: 'pop-graphs',       title: 'Graphs',         component: PopulationGraphsPanel,     sidebar: 'right', order: 1, collapsible: false, defaultOpen: true },
      { id: 'pop-ai',           title: 'AI Mentor',      component: PopulationAIPanel,         sidebar: 'right', order: 2, collapsible: true,  defaultOpen: true, variant: 'elevated', HeaderActions: PopulationAIIndicator },
    ]
  },

  getGraphConfigs() { return [] },
  getGuidedExperiments() { return POPULATION_CHALLENGES },
  getGlossaryEntries() { return [] },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Watch populations rise and fall' },
      { id: 'ap',          label: 'AP Biology',  color: '#22d3ee', description: 'Rate parameters, equilibrium, phase portrait' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Logistic term, numerical stability, RK4 vs Euler' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      { id: 'balanced',   label: 'Balanced Cycle', description: 'Classic sustained oscillation', params: { initialPrey: 100, initialPredators: 20 }, recommendedMode: 'beginner' },
      { id: 'large-swing', label: 'Boom & Bust',   description: 'Start far from equilibrium for wild swings', params: { initialPrey: 300, initialPredators: 10 }, recommendedMode: 'ap' },
    ]
  },

  getMisconceptionRules() { return [] },

  buildAIContext(): SimulationContext {
    const { physicsState, params } = usePopulationStore.getState()
    const { status } = useSimulationStore.getState()
    return {
      simulationId: 'population-dynamics',
      snapshot: physicsState
        ? {
            prey:                physicsState.prey,
            predators:           physicsState.predators,
            time:                physicsState.time,
            equilibriumPrey:     physicsState.equilibriumPrey,
            equilibriumPredator: physicsState.equilibriumPredator,
          }
        : null,
      params: {
        initialPrey:      params.initialPrey,
        initialPredators: params.initialPredators,
        alpha:            params.alpha,
        beta:             params.beta,
        gamma:            params.gamma,
        delta:            params.delta,
        carryingCapacity: params.carryingCapacity,
      },
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips() { return [] },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const eng = engine as unknown as PopulationEngine
    return { prey: eng.state.prey, predators: eng.state.predators }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, physicsState } = usePopulationStore.getState()
    return {
      params: { alpha: params.alpha, beta: params.beta, gamma: params.gamma, delta: params.delta },
      metrics: {
        prey:      physicsState?.prey ?? 0,
        predators: physicsState?.predators ?? 0,
      },
    }
  },

  reset(engine: AnyEngine): void {
    const eng = engine as unknown as PopulationEngine
    const { params } = usePopulationStore.getState()
    eng.reset(params)
    usePopulationStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  exportCSV(engine: AnyEngine): void {
    const eng = engine as unknown as PopulationEngine
    const rows = eng.state.history
    const headers = 'time,prey,predators\n'
    const body = rows.map((r) => `${r.t},${r.prey},${r.pred}`).join('\n') + '\n'
    const blob = new Blob([headers + body], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `population-dynamics-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
