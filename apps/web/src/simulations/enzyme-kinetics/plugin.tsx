import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { EnzymeEngine } from './engine/EnzymeEngine'
import { DEFAULT_PARAMS, apparentConstants } from './engine/EnzymeTypes'
import { EnzymeScene } from './renderer/EnzymeScene'
import { EnzymeControlPanel } from './components/ControlPanel'
import { EnzymeGraphsPanel } from './components/GraphsPanel'
import { EnzymeMeasurementPanel } from './components/MeasurementPanel'
import { EnzymeAIPanel, EnzymeAIIndicator } from './components/AIPanel'
import { EnzymeLifecycle } from './LifecycleComponent'
import { ENZYME_CHALLENGES } from './ai/EnzymeChallenges'
import { GuidedExperimentPanel } from '@/shared/components/scientific/GuidedExperimentPanel'
import { useEnzymeStore } from './store/enzymeStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

function EnzymeGuidedPanel() {
  return <GuidedExperimentPanel challenges={ENZYME_CHALLENGES} />
}

export const EnzymeKineticsPlugin: SimulationPlugin = {
  id: 'enzyme-kinetics',

  metadata: {
    id:          'enzyme-kinetics',
    title:       'Enzyme Kinetics',
    subtitle:    'Michaelis-Menten Saturation & Inhibition',
    discipline:  'biology',
    icon:        '🧬',
    description: 'Watch enzymes convert substrate to product, discover why reaction rate saturates at Vmax, and explore how competitive and non-competitive inhibitors reshape the kinetics.',
    difficulty:  'intermediate',
    tags:        ['biology', 'biochemistry', 'enzymes', 'michaelis-menten', 'kinetics', 'inhibition'],
  },

  createEngine(): AnyEngine {
    return new EnzymeEngine(DEFAULT_PARAMS) as unknown as AnyEngine
  },

  SceneComponent:     EnzymeScene,
  LifecycleComponent: EnzymeLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      { id: 'enz-controls',     title: 'Controls',       component: EnzymeControlPanel,     sidebar: 'left',  order: 0, collapsible: false, defaultOpen: true },
      { id: 'enz-experiments',  title: 'Investigations', component: EnzymeGuidedPanel,       sidebar: 'left',  order: 1, collapsible: true,  defaultOpen: false },
      { id: 'enz-measurements', title: 'Measurements',   component: EnzymeMeasurementPanel, sidebar: 'right', order: 0, collapsible: false, defaultOpen: true },
      { id: 'enz-graphs',       title: 'Graphs',         component: EnzymeGraphsPanel,      sidebar: 'right', order: 1, collapsible: false, defaultOpen: true },
      { id: 'enz-ai',           title: 'AI Mentor',      component: EnzymeAIPanel,          sidebar: 'right', order: 2, collapsible: true,  defaultOpen: true, variant: 'elevated', HeaderActions: EnzymeAIIndicator },
    ]
  },

  getGraphConfigs() { return [] },
  getGuidedExperiments() { return ENZYME_CHALLENGES },
  getGlossaryEntries() { return [] },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Watch enzymes saturate' },
      { id: 'ap',          label: 'AP Biology',  color: '#22d3ee', description: 'Vmax, Km, inhibitors, Lineweaver-Burk' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Rate-law derivation and steady-state approximation' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      { id: 'fast',        label: 'Fast Enzyme',  description: 'High kcat, low Km', params: { kcat: 8, km: 0.5, substrateConc: 5, enzymeConc: 0.5 }, recommendedMode: 'beginner' },
      { id: 'inhibited',   label: 'Competitive Block', description: 'Competitive inhibitor present', params: { inhibitorType: 'competitive', inhibitorConc: 3 }, recommendedMode: 'ap' },
    ]
  },

  getMisconceptionRules() { return [] },

  buildAIContext(): SimulationContext {
    const { physicsState, params } = useEnzymeStore.getState()
    const { status } = useSimulationStore.getState()
    const { vmax, km } = apparentConstants(params)
    return {
      simulationId: 'enzyme-kinetics',
      snapshot: physicsState
        ? {
            substrate: physicsState.substrateConc,
            product:   physicsState.productConc,
            rate:      physicsState.reactionRate,
            vmax:      physicsState.vmax,
            km:        physicsState.km,
            time:      physicsState.time,
          }
        : null,
      params: {
        substrateConc: params.substrateConc,
        enzymeConc:    params.enzymeConc,
        kcat:          params.kcat,
        km:            params.km,
        vmax,
        apparentKm:    km,
        inhibitorType: params.inhibitorType,
        inhibitorConc: params.inhibitorConc,
      },
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips() { return [] },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const eng = engine as unknown as EnzymeEngine
    return { substrate: eng.state.substrateConc, product: eng.state.productConc, rate: eng.state.reactionRate }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, physicsState } = useEnzymeStore.getState()
    const { vmax, km } = apparentConstants(params)
    return {
      params: { substrateConc: params.substrateConc, enzymeConc: params.enzymeConc, kcat: params.kcat, inhibitorType: params.inhibitorType },
      metrics: { vmax, km, rate: physicsState?.reactionRate ?? 0 },
    }
  },

  reset(engine: AnyEngine): void {
    const eng = engine as unknown as EnzymeEngine
    const { params } = useEnzymeStore.getState()
    eng.reset(params)
    useEnzymeStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  applyParams(params: Record<string, number | string>): void {
    const update = useEnzymeStore.getState().updateParam as (k: string, v: number | string) => void
    for (const [k, v] of Object.entries(params)) update(k, v)
  },

  exportCSV(engine: AnyEngine): void {
    const eng = engine as unknown as EnzymeEngine
    const headers = 'time,substrate,product,rate\n'
    const body = eng.state.history.map((r) => `${r.t},${r.substrate},${r.product},${r.rate}`).join('\n') + '\n'
    const blob = new Blob([headers + body], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `enzyme-kinetics-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
