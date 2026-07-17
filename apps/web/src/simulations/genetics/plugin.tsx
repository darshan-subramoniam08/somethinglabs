import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { GeneticsEngine } from './engine/GeneticsEngine'
import { DEFAULT_PARAMS } from './engine/GeneticsTypes'
import { GeneticsScene } from './renderer/GeneticsScene'
import { GeneticsControlPanel } from './components/ControlPanel'
import { GeneticsGraphsPanel } from './components/GraphsPanel'
import { GeneticsMeasurementPanel } from './components/MeasurementPanel'
import { GeneticsAIPanel, GeneticsAIIndicator } from './components/AIPanel'
import { GeneticsLifecycle } from './LifecycleComponent'
import { GENETICS_CHALLENGES } from './ai/GeneticsChallenges'
import { GuidedExperimentPanel } from '@/shared/components/scientific/GuidedExperimentPanel'
import { useGeneticsStore } from './store/geneticsStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

function GeneticsGuidedPanel() {
  return <GuidedExperimentPanel challenges={GENETICS_CHALLENGES} />
}

export const GeneticsPlugin: SimulationPlugin = {
  id: 'genetics',

  metadata: {
    id:          'genetics',
    title:       'Genetics & Heredity',
    subtitle:    'Punnett Squares & Hardy-Weinberg Equilibrium',
    discipline:  'biology',
    icon:        '🧬',
    description: 'Fill in interactive Punnett squares (mono- and dihybrid), then watch allele frequencies evolve in a Hardy-Weinberg population under selection, mutation, migration, and genetic drift.',
    difficulty:  'intermediate',
    tags:        ['biology', 'genetics', 'heredity', 'punnett', 'hardy-weinberg', 'evolution', 'alleles'],
  },

  createEngine(): AnyEngine {
    return new GeneticsEngine(DEFAULT_PARAMS) as unknown as AnyEngine
  },

  SceneComponent:     GeneticsScene,
  LifecycleComponent: GeneticsLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      { id: 'gen-controls',     title: 'Controls',       component: GeneticsControlPanel,   sidebar: 'left',  order: 0, collapsible: false, defaultOpen: true },
      { id: 'gen-experiments',  title: 'Investigations', component: GeneticsGuidedPanel,     sidebar: 'left',  order: 1, collapsible: true,  defaultOpen: false },
      { id: 'gen-measurements', title: 'Measurements',   component: GeneticsMeasurementPanel, sidebar: 'right', order: 0, collapsible: false, defaultOpen: true },
      { id: 'gen-graphs',       title: 'Graphs',         component: GeneticsGraphsPanel,     sidebar: 'right', order: 1, collapsible: false, defaultOpen: true },
      { id: 'gen-ai',           title: 'AI Mentor',      component: GeneticsAIPanel,         sidebar: 'right', order: 2, collapsible: true,  defaultOpen: true, variant: 'elevated', HeaderActions: GeneticsAIIndicator },
    ]
  },

  getGraphConfigs() { return [] },
  getGuidedExperiments() { return GENETICS_CHALLENGES },
  getGlossaryEntries() { return [] },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Monohybrid Punnett squares' },
      { id: 'ap',          label: 'AP Biology',  color: '#22d3ee', description: 'Dihybrid crosses, Hardy-Weinberg equilibrium' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Selection, mutation, migration & genetic drift' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      { id: 'mono',   label: 'Monohybrid Aa×Aa', description: 'Classic 3:1 cross', params: { subMode: 'punnett', crossType: 'monohybrid', parent1: 'Aa', parent2: 'Aa' }, recommendedMode: 'beginner' },
      { id: 'dihy',   label: 'Dihybrid AaBb×AaBb', description: '9:3:3:1 cross', params: { subMode: 'punnett', crossType: 'dihybrid', parent1: 'AaBb', parent2: 'AaBb' }, recommendedMode: 'ap' },
      { id: 'select', label: 'Selection vs recessive', description: 'HW with w(aa)=0.5', params: { subMode: 'hardyweinberg', initialP: 0.5, fitnessaa: 0.5 }, recommendedMode: 'engineering' },
    ]
  },

  getMisconceptionRules() { return [] },

  buildAIContext(): SimulationContext {
    const { physicsState, params } = useGeneticsStore.getState()
    const { status } = useSimulationStore.getState()
    return {
      simulationId: 'genetics',
      snapshot: physicsState
        ? { p: physicsState.hw.p, q: physicsState.hw.q, freqAA: physicsState.hw.freqAA, freqAa: physicsState.hw.freqAa, freqaa: physicsState.hw.freqaa, generation: physicsState.hw.generation }
        : null,
      params: {
        subMode: params.subMode, crossType: params.crossType, parent1: params.parent1, parent2: params.parent2,
        initialP: params.initialP, fitnessAA: params.fitnessAA, fitnessAa: params.fitnessAa, fitnessaa: params.fitnessaa,
        mutationRate: params.mutationRate, migrationRate: params.migrationRate, populationSize: params.populationSize,
      },
      recentActions: [],
      mode: 'beginner',
      isRunning: status === 'playing',
    }
  },

  getContextChips() { return [] },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const eng = engine as unknown as GeneticsEngine
    return { p: eng.state.hw.p, q: eng.state.hw.q, generation: eng.state.hw.generation }
  },

  applyParams(params: Record<string, number | string>): void {
    const update = useGeneticsStore.getState().updateParam as (k: string, v: number | string) => void
    for (const [k, v] of Object.entries(params)) update(k, v)
  },

  reset(engine: AnyEngine): void {
    const eng = engine as unknown as GeneticsEngine
    const { params } = useGeneticsStore.getState()
    eng.reset(params)
    useGeneticsStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  exportCSV(engine: AnyEngine): void {
    const eng = engine as unknown as GeneticsEngine
    const headers = 'generation,p,q,freqAA,freqAa,freqaa\n'
    const body = eng.state.hw.history.map((r) => `${r.gen},${r.p.toFixed(4)},${r.q.toFixed(4)},${r.freqAA.toFixed(4)},${r.freqAa.toFixed(4)},${r.freqaa.toFixed(4)}`).join('\n') + '\n'
    const blob = new Blob([headers + body], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `genetics-hardy-weinberg-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
