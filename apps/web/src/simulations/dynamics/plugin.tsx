import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { DynamicsEngine } from './engine/DynamicsEngine'
import { DEFAULT_PARAMS } from './engine/DynamicsTypes'
import { DynamicsScene } from './renderer/DynamicsScene'
import { DynamicsControlPanel } from './components/ControlPanel'
import { DynamicsGraphsPanel } from './components/GraphsPanel'
import { DynamicsMeasurementPanel } from './components/MeasurementPanel'
import { DynamicsAIPanel, DynamicsAIIndicator } from './components/AIPanel'
import { DynamicsLifecycle } from './LifecycleComponent'
import { DYNAMICS_CHALLENGES } from './ai/DynamicsChallenges'
import { GuidedExperimentPanel } from '@/shared/components/scientific/GuidedExperimentPanel'
import { useDynamicsStore } from './store/dynamicsStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

function DynamicsGuidedPanel() {
  return <GuidedExperimentPanel challenges={DYNAMICS_CHALLENGES} />
}

export const DynamicsPlugin: SimulationPlugin = {
  id: 'dynamics',

  metadata: {
    id:          'dynamics',
    title:       'Newton\'s Laws',
    subtitle:    'Forces, Friction & Free-Body Diagrams',
    discipline:  'physics',
    icon:        '🧱',
    description: 'Build free-body diagrams, explore F = ma with friction and inclines, watch the static-to-kinetic friction transition, and analyze connected objects with an Atwood machine.',
    difficulty:  'introductory',
    tags:        ['physics', 'newton', 'forces', 'friction', 'free-body-diagram', 'mechanics', 'atwood'],
  },

  createEngine(): AnyEngine {
    return new DynamicsEngine(DEFAULT_PARAMS) as unknown as AnyEngine
  },

  SceneComponent:     DynamicsScene,
  LifecycleComponent: DynamicsLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      { id: 'dyn-controls',     title: 'Controls',       component: DynamicsControlPanel,   sidebar: 'left',  order: 0, collapsible: false, defaultOpen: true },
      { id: 'dyn-experiments',  title: 'Investigations', component: DynamicsGuidedPanel,     sidebar: 'left',  order: 1, collapsible: true,  defaultOpen: false },
      { id: 'dyn-measurements', title: 'Measurements',   component: DynamicsMeasurementPanel, sidebar: 'right', order: 0, collapsible: false, defaultOpen: true },
      { id: 'dyn-graphs',       title: 'Graphs',         component: DynamicsGraphsPanel,     sidebar: 'right', order: 1, collapsible: false, defaultOpen: true },
      { id: 'dyn-ai',           title: 'AI Mentor',      component: DynamicsAIPanel,         sidebar: 'right', order: 2, collapsible: true,  defaultOpen: true, variant: 'elevated', HeaderActions: DynamicsAIIndicator },
    ]
  },

  getGraphConfigs() { return [] },
  getGuidedExperiments() { return DYNAMICS_CHALLENGES },
  getGlossaryEntries() { return [] },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Flat surface, simple push — isolate F = ma' },
      { id: 'ap',          label: 'AP Physics',  color: '#22d3ee', description: 'Inclines, static & kinetic friction, full free-body diagrams' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Atwood machine, connected objects, numerical vs analytical' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      { id: 'push',     label: 'Simple Push', description: 'Frictionless flat surface', params: { mass: 2, appliedForce: 10, inclineAngle: 0, muStatic: 0, muKinetic: 0, scenario: 'block' }, recommendedMode: 'beginner' },
      { id: 'friction', label: 'Friction',    description: 'Static vs kinetic on a flat surface', params: { mass: 2, appliedForce: 0, muStatic: 0.5, muKinetic: 0.3, inclineAngle: 0, scenario: 'block' }, recommendedMode: 'ap' },
      { id: 'incline',  label: 'Incline',     description: '30° ramp with friction', params: { mass: 2, appliedForce: 0, inclineAngle: 30, muStatic: 0.4, muKinetic: 0.3, scenario: 'block' }, recommendedMode: 'ap' },
    ]
  },

  getMisconceptionRules() { return [] },

  buildAIContext(): SimulationContext {
    const { physicsState, params } = useDynamicsStore.getState()
    const { status } = useSimulationStore.getState()
    const net = physicsState?.forces.find((f) => f.key === 'net')
    return {
      simulationId: 'dynamics',
      snapshot: physicsState
        ? {
            netForce:      net?.magnitude ?? 0,
            acceleration:  physicsState.acceleration,
            velocity:      physicsState.velocity,
            normalForce:   physicsState.normalForce,
            frictionForce: physicsState.frictionForce,
            time:          physicsState.time,
          }
        : null,
      params: {
        mass:         params.mass,
        appliedForce: params.appliedForce,
        forceAngle:   params.forceAngle,
        inclineAngle: params.inclineAngle,
        muStatic:     params.muStatic,
        muKinetic:    params.muKinetic,
        gravity:      params.gravity,
        scenario:     params.scenario,
      },
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips() { return [] },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const eng = engine as unknown as DynamicsEngine
    return { velocity: eng.state.velocity, acceleration: eng.state.acceleration, position: eng.state.position }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, physicsState } = useDynamicsStore.getState()
    return {
      params: { mass: params.mass, appliedForce: params.appliedForce, inclineAngle: params.inclineAngle, muStatic: params.muStatic, muKinetic: params.muKinetic },
      metrics: { acceleration: physicsState?.acceleration ?? 0, netForce: physicsState?.forces.find((f) => f.key === 'net')?.magnitude ?? 0 },
    }
  },

  applyParams(params: Record<string, number | string>): void {
    const update = useDynamicsStore.getState().updateParam as (k: string, v: number | string) => void
    for (const [k, v] of Object.entries(params)) update(k, v)
  },

  reset(engine: AnyEngine): void {
    const eng = engine as unknown as DynamicsEngine
    const { params } = useDynamicsStore.getState()
    eng.reset(params)
    useDynamicsStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  exportCSV(engine: AnyEngine): void {
    const eng = engine as unknown as DynamicsEngine
    const headers = 'time,position,velocity,acceleration\n'
    const body = eng.state.history.map((r) => `${r.t},${r.position},${r.velocity},${r.acceleration}`).join('\n') + '\n'
    const blob = new Blob([headers + body], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `dynamics-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
