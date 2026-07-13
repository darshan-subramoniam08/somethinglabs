import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { DiffusionEngine } from './engine/DiffusionEngine'
import { DEFAULT_PARAMS } from './engine/DiffusionTypes'
import { DiffusionScene } from './renderer/DiffusionScene'
import { DiffusionControlPanel } from './components/ControlPanel'
import { DiffusionMeasurementPanel } from './components/MeasurementPanel'
import { DiffusionGraphsPanel } from './components/GraphsPanel'
import { DiffusionGuidedExperimentPanel } from './components/GuidedExperimentPanel'
import { DiffusionAIPanel, DiffusionAIIndicator } from './components/AIPanel'
import {
  DiffusionDiagnosticsPanel,
  DiffusionTimelineScrubber,
  DiffusionExperimentComparison,
  DiffusionLabNotebook,
} from './components/D5Panels'
import { DiffusionLifecycle } from './LifecycleComponent'
import { DIFFUSION_CHALLENGES } from './ai/DiffusionChallenges'
import { DIFFUSION_GLOSSARY } from './ai/DiffusionGlossary'
import { useDiffusionStore } from './store/diffusionStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

export const DiffusionOsmosisPlugin: SimulationPlugin = {
  id: 'diffusion-osmosis',

  metadata: {
    id:          'diffusion-osmosis',
    title:       'Diffusion & Osmosis',
    subtitle:    'Brownian Motion, Fick\'s Law & Osmotic Pressure',
    discipline:  'biology',
    icon:        '🔬',
    description: 'Simulate molecular diffusion and osmosis at the microscopic level. Observe Brownian motion, Fick\'s Law, and osmotic pressure through a semi-permeable membrane.',
    difficulty:  'introductory',
    tags:        ['biology', 'chemistry', 'diffusion', 'osmosis', 'brownian-motion', 'membrane'],
  },

  createEngine(): AnyEngine {
    return new DiffusionEngine(DEFAULT_PARAMS) as unknown as AnyEngine  // DiffusionEngine doesn't extend SimulationEngine
  },

  SceneComponent: DiffusionScene,
  LifecycleComponent: DiffusionLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      {
        id:          'diffusion-controls',
        title:       'Controls',
        component:   DiffusionControlPanel,
        sidebar:     'left',
        order:       0,
        collapsible: false,
        defaultOpen: true,
      },
      {
        id:          'diffusion-experiments',
        title:       'Investigations',
        component:   DiffusionGuidedExperimentPanel,
        sidebar:     'left',
        order:       1,
        collapsible: true,
        defaultOpen: false,
      },
      {
        id:          'diffusion-measurements',
        title:       'Measurements',
        component:   DiffusionMeasurementPanel,
        sidebar:     'right',
        order:       0,
        collapsible: false,
        defaultOpen: true,
      },
      {
        id:          'diffusion-graphs',
        title:       'Graphs',
        component:   DiffusionGraphsPanel,
        sidebar:     'right',
        order:       1,
        collapsible: false,
        defaultOpen: true,
      },
      {
        id:            'diffusion-ai',
        title:         'AI Mentor',
        component:     DiffusionAIPanel,
        sidebar:       'right',
        order:         2,
        collapsible:   true,
        defaultOpen:   true,
        variant:       'elevated',
        HeaderActions: DiffusionAIIndicator,
      },
      {
        id:          'diffusion-diagnostics',
        title:       'Diagnostics',
        component:   DiffusionDiagnosticsPanel,
        sidebar:     'right',
        order:       3,
        collapsible: true,
        defaultOpen: true,
        modeFrom:    'engineering',
      },
      {
        id:          'diffusion-timeline',
        title:       'Timeline',
        component:   DiffusionTimelineScrubber,
        sidebar:     'right',
        order:       4,
        collapsible: true,
        defaultOpen: false,
        modeFrom:    'ap',
      },
      {
        id:          'diffusion-comparison',
        title:       'Experiment Comparison',
        component:   DiffusionExperimentComparison,
        sidebar:     'left',
        order:       2,
        collapsible: true,
        defaultOpen: false,
        modeFrom:    'ap',
      },
      {
        id:          'diffusion-notebook',
        title:       'Lab Notebook',
        component:   DiffusionLabNotebook,
        sidebar:     'left',
        order:       3,
        collapsible: true,
        defaultOpen: false,
      },
    ]
  },

  getGraphConfigs() {
    return []  // Diffusion uses its own graph panel with custom rendering
  },

  getGuidedExperiments() {
    return DIFFUSION_CHALLENGES
  },

  getGlossaryEntries() {
    return Object.values(DIFFUSION_GLOSSARY)
  },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',   color: '#10b981', description: 'Analogies and intuitive explanations' },
      { id: 'ap',          label: 'AP Biology', color: '#22d3ee', description: 'Fick\'s Law, osmotic pressure, quantitative analysis' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Stochastic modeling, numerical diffusion, Wiener process' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      {
        id:              'default',
        label:           'Default',
        description:     'Osmosis scenario: solute on left, semi-permeable membrane',
        params:          { particleCount: 40, solventCount: 60, temperature: 300, solutePermeability: 0, solventPermeability: 1 },
        recommendedMode: 'beginner',
      },
      {
        id:              'full-diffusion',
        label:           'Free Diffusion',
        description:     'Fully permeable membrane — classic diffusion to equilibrium',
        params:          { particleCount: 40, solventCount: 60, temperature: 300, solutePermeability: 1, solventPermeability: 1 },
        recommendedMode: 'ap',
      },
      {
        id:              'high-temp',
        label:           'High Temperature',
        description:     'Faster diffusion at 380 K — compare equilibration rate',
        params:          { particleCount: 40, solventCount: 60, temperature: 380, solutePermeability: 1, solventPermeability: 1 },
        recommendedMode: 'ap',
      },
    ]
  },

  getMisconceptionRules() {
    return []  // Handled by AI service
  },

  buildAIContext(): SimulationContext {
    const { physicsState, params }  = useDiffusionStore.getState()
    const { status }                = useSimulationStore.getState()
    return {
      simulationId: 'diffusion-osmosis',
      snapshot:     null,
      params: {
        particleCount:       params.particleCount,
        temperature:         params.temperature,
        solutePermeability:  params.solutePermeability,
        solventPermeability: params.solventPermeability,
        concentrationLeft:   physicsState?.concentrationLeft ?? 0,
        concentrationRight:  physicsState?.concentrationRight ?? 0,
      },
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips(): string[] {
    return []  // DiffusionAIPanel computes chips reactively
  },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const diff = engine as unknown as DiffusionEngine
    const { state } = diff
    return {
      concLeft:  state.concentrationLeft,
      concRight: state.concentrationRight,
      flux:      state.netFlux,
      osmotic:   state.osmoticPressure,
    }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, physicsState } = useDiffusionStore.getState()
    return {
      params: {
        particleCount: params.particleCount,
        temperature:   params.temperature,
        solutePerm:    params.solutePermeability,
        solventPerm:   params.solventPermeability,
      },
      metrics: {
        concLeft:  physicsState?.concentrationLeft ?? 0,
        concRight: physicsState?.concentrationRight ?? 0,
        flux:      physicsState?.netFlux ?? 0,
        osmotic:   physicsState?.osmoticPressure ?? 0,
      },
    }
  },

  reset(engine: AnyEngine): void {
    const diffEngine = engine as unknown as DiffusionEngine  // DiffusionEngine is not a subclass of SimulationEngine
    const { params } = useDiffusionStore.getState()
    diffEngine.reset(params)
    useDiffusionStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  exportCSV(engine: AnyEngine): void {
    const diffEngine = engine as unknown as DiffusionEngine
    const { history, state } = diffEngine
    if (!state) return

    const headers = 'time,concentrationLeft,concentrationRight,netFlux,osmoticPressure,temperature\n'
    const rows = history.length > 0
      ? history.map((r) =>
          `${r.time},${r.concentrationLeft},${r.concentrationRight},${r.netFlux},${r.osmoticPressure},${r.temperature}`
        ).join('\n') + '\n'
      : `${state.time.toFixed(3)},${state.concentrationLeft},${state.concentrationRight},${state.netFlux.toFixed(3)},${state.osmoticPressure.toFixed(4)},${state.temperature}\n`

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `diffusion-osmosis-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
