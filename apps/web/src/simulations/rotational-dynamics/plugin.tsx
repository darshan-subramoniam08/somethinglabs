import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { RotationalPhysicsEngine } from './engine/RotationalPhysics'
import { DEFAULT_PARAMS, DEFAULT_STATE } from './engine/RotationalTypes'
import { RotationalScene } from './renderer/RotationalScene'
import { ControlPanel } from './components/ControlPanel'
import { MeasurementPanel } from './components/MeasurementPanel'
import { EquationPanel } from './components/EquationPanel'
import { GraphsPanel } from './components/GraphsPanel'
import { GuidedExperimentPanel } from './components/GuidedExperimentPanel'
import { RotationalAIPanel, AIMentorIndicator } from './components/AIPanel'
import {
  RotationalDiagnosticsPanel,
  RotationalTimelineScrubber,
  RotationalExperimentComparison,
  RotationalLabNotebook,
  RotationalIntegratorComparison,
} from './components/D5Panels'
import { RotationalLifecycle } from './LifecycleComponent'
import { LabProvider } from './LabContext'
import { ROTATIONAL_GRAPHS } from './graphConfigs'
import { ROTATIONAL_CHALLENGES } from './ai/RotationalChallenges'
import { ROTATIONAL_GLOSSARY } from './ai/RotationalGlossary'
import { useRotationalStore } from './store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { ReactNode } from 'react'
import type { SimulationContext } from '@/types/ai'

// Adapts RotationalScene (which expects RotationalPhysicsEngine) to the generic SceneProps
function RotationalSceneAdapter({ engine }: { engine: AnyEngine }) {
  return <RotationalScene engine={engine as RotationalPhysicsEngine} />
}

// Provides LabContext (used by MeasurementPanel for CSV export) with engine bound in
function RotationalContextProvider({
  engine,
  children,
}: {
  engine: AnyEngine
  children: ReactNode
}) {
  function exportCSV() {
    const csv = engine.recorder.exportCSV()
    if (!csv) return
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `rotational-dynamics-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
  return <LabProvider exportCSV={exportCSV}>{children}</LabProvider>
}

export const RotationalDynamicsPlugin: SimulationPlugin = {
  id: 'rotational-dynamics',

  metadata: {
    id:          'rotational-dynamics',
    title:       'Rotational Dynamics',
    subtitle:    'Torque, Angular Momentum & Moment of Inertia',
    discipline:  'physics',
    icon:        '⚙️',
    description: 'Explore how forces create rotation, how mass distribution affects spin, and how angular momentum is conserved in a rigid-body system.',
    difficulty:  'intermediate',
    tags:        ['physics', 'rotation', 'torque', 'angular-momentum', 'mechanics', 'newton'],
  },

  createEngine(): AnyEngine {
    return new RotationalPhysicsEngine(DEFAULT_PARAMS)
  },

  SceneComponent:     RotationalSceneAdapter,
  LifecycleComponent: RotationalLifecycle,
  ContextProvider:    RotationalContextProvider,

  getPanels(): ComponentRegistration[] {
    return [
      // Left sidebar
      {
        id:          'controls',
        title:       'Controls',
        component:   ControlPanel,
        sidebar:     'left',
        order:       0,
        collapsible: false,
        defaultOpen: true,
      },
      {
        id:          'equations',
        title:       'Live Equations',
        component:   EquationPanel,
        sidebar:     'left',
        order:       1,
        collapsible: true,
        defaultOpen: true,
        modeFrom:    'ap',
      },
      {
        id:          'experiments',
        title:       'Investigations',
        component:   GuidedExperimentPanel,
        sidebar:     'left',
        order:       2,
        collapsible: true,
        defaultOpen: false,
      },
      // Right sidebar
      {
        id:          'measurements',
        title:       'Measurements',
        component:   MeasurementPanel,
        sidebar:     'right',
        order:       0,
        collapsible: false,
        defaultOpen: true,
      },
      {
        id:          'graphs',
        title:       'Graphs',
        component:   GraphsPanel,
        sidebar:     'right',
        order:       1,
        collapsible: false,
        defaultOpen: true,
      },
      {
        id:            'ai-mentor',
        title:         'AI Mentor',
        component:     RotationalAIPanel,
        sidebar:       'right',
        order:         2,
        collapsible:   true,
        defaultOpen:   true,
        variant:       'elevated',
        HeaderActions: AIMentorIndicator,
      },
      {
        id:          'diagnostics',
        title:       'Diagnostics',
        component:   RotationalDiagnosticsPanel,
        sidebar:     'right',
        order:       3,
        collapsible: true,
        defaultOpen: true,
        modeFrom:    'engineering',
      },
      {
        id:          'timeline',
        title:       'Timeline',
        component:   RotationalTimelineScrubber,
        sidebar:     'right',
        order:       4,
        collapsible: true,
        defaultOpen: false,
        modeFrom:    'ap',
      },
      {
        id:          'comparison',
        title:       'Experiment Comparison',
        component:   RotationalExperimentComparison,
        sidebar:     'left',
        order:       3,
        collapsible: true,
        defaultOpen: false,
        modeFrom:    'ap',
      },
      {
        id:          'notebook',
        title:       'Lab Notebook',
        component:   RotationalLabNotebook,
        sidebar:     'left',
        order:       4,
        collapsible: true,
        defaultOpen: false,
      },
      {
        id:          'integrator-comparison',
        title:       'Integrator Comparison',
        component:   RotationalIntegratorComparison,
        sidebar:     'left',
        order:       5,
        collapsible: true,
        defaultOpen: false,
        modeFrom:    'engineering',
      },
    ]
  },

  getGraphConfigs() {
    return ROTATIONAL_GRAPHS
  },

  getGuidedExperiments() {
    return ROTATIONAL_CHALLENGES
  },

  getGlossaryEntries() {
    return Object.values(ROTATIONAL_GLOSSARY)
  },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Conceptual exploration with intuitive explanations' },
      { id: 'ap',          label: 'AP Physics',  color: '#22d3ee', description: 'Quantitative analysis with equations and graphs' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Computational methods and numerical analysis' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      {
        id:              'default',
        label:           'Default',
        description:     'Standard 1 kg disk with 2 N applied force',
        params:          { mass: 1, radius: 0.5, appliedForce: 2, forceRadius: 0.5, frictionCoefficient: 0 },
        recommendedMode: 'beginner',
      },
      {
        id:              'heavy-ring',
        label:           'Heavy Ring',
        description:     'Ring geometry — demonstrates high moment of inertia',
        params:          { mass: 3, radius: 0.6, geometry: 'ring', appliedForce: 5, forceRadius: 0.6 },
        recommendedMode: 'ap',
      },
      {
        id:              'friction-decay',
        label:           'Friction Decay',
        description:     'Disk spun up then subjected to Coulomb friction',
        params:          { mass: 1, radius: 0.5, appliedForce: 0, frictionCoefficient: 0.3 },
        recommendedMode: 'ap',
      },
    ]
  },

  getMisconceptionRules() {
    return []  // Handled by AI service (SmartStubAIService / GeminiAIService)
  },

  buildAIContext(): SimulationContext {
    const { physicsState, derived, params } = useRotationalStore.getState()
    const { status, elapsedTime }           = useSimulationStore.getState()
    // Mode and recentActions are accessed in AIPanel directly for reactive updates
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
            elapsed:         elapsedTime,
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
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips(): string[] {
    return []  // RotationalAIPanel computes chips reactively from store subscriptions
  },

  getTimelineSnapshot(_engine: AnyEngine): Record<string, number> {
    const { physicsState, derived } = useRotationalStore.getState()
    return {
      omega: physicsState.omega,
      theta: physicsState.theta,
      KE:    derived?.kineticEnergy ?? 0,
      L:     derived?.angularMomentum ?? 0,
    }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, derived, physicsState } = useRotationalStore.getState()
    return {
      params: {
        mass:     params.mass,
        radius:   params.radius,
        force:    params.appliedForce,
        r_force:  params.forceRadius,
        friction: params.frictionCoefficient,
      },
      metrics: {
        omega:  physicsState.omega,
        KE:     derived?.kineticEnergy ?? 0,
        torque: derived?.netTorque ?? 0,
        L:      derived?.angularMomentum ?? 0,
      },
    }
  },

  reset(engine: AnyEngine): void {
    const rotEngine = engine as RotationalPhysicsEngine
    const { params } = useRotationalStore.getState()
    rotEngine.reset(DEFAULT_STATE)
    rotEngine.updateParams(params)
    useRotationalStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  exportCSV(engine: AnyEngine): void {
    const csv = engine.recorder.exportCSV()
    if (!csv) return
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `rotational-dynamics-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
