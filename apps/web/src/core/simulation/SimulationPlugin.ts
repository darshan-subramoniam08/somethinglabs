import type { SimulationMode } from '@/types/simulation'
import type { GraphConfig } from '@/types/ui'
import type {
  ExperimentChallenge,
  ConceptGlossaryEntry,
  SimulationContext,
} from '@/types/ai'
import type { SimulationEngine } from '@/shared/simulation/SimulationEngine'
import type { ReactNode, ComponentType } from 'react'

// Opaque engine type used by the runtime — simulations cast internally as needed.
export type AnyEngine = SimulationEngine<Record<string, number>>

export interface SimulationMetadata {
  id: string
  title: string
  subtitle: string
  discipline: 'physics' | 'chemistry' | 'biology' | 'mathematics' | 'engineering'
  icon: string
  description: string
  difficulty: 'introductory' | 'intermediate' | 'advanced'
  tags: string[]
  coverImage?: string
}

// A panel that appears in the simulation's sidebars.
// The component reads its data from its own Zustand stores — no props needed.
export interface ComponentRegistration {
  id: string
  title: string
  component: ComponentType
  sidebar: 'left' | 'right'
  order: number
  collapsible: boolean
  defaultOpen: boolean
  // Only render when current mode >= this threshold
  modeFrom?: SimulationMode
  variant?: 'default' | 'elevated' | 'inset'
  // Optional component rendered in the panel header (indicators, buttons)
  HeaderActions?: ComponentType
}

export interface PresetConfig {
  id: string
  label: string
  description: string
  params: Record<string, number | string>
  recommendedMode?: SimulationMode
}

export interface ModeDefinition {
  id: SimulationMode
  label: string
  color: string
  description: string
}

export interface MisconceptionRule {
  id: string
  trigger: (actions: string[]) => boolean
  description: string
  correction: string
}

// Props passed to both SceneComponent and LifecycleComponent
export interface SceneProps {
  engine: AnyEngine
}

export interface SimulationPlugin {
  readonly id: string
  readonly metadata: SimulationMetadata

  // Engine factory — called once on mount by SimulationRuntime
  createEngine(): AnyEngine

  // 3D scene rendered in the center column
  SceneComponent: ComponentType<SceneProps>

  // Render-nothing component that runs simulation-specific hooks
  // (param sync, misconception detection, action tracking, etc.)
  LifecycleComponent: ComponentType<SceneProps>

  // Optional: wraps the entire runtime to provide simulation-specific React contexts
  ContextProvider?: ComponentType<{ engine: AnyEngine; children: ReactNode }>

  // Panel registrations — all left/right sidebar panels including the AI panel
  getPanels(): ComponentRegistration[]

  // Data configs for the graph system
  getGraphConfigs(): GraphConfig[]

  // Educational content
  getGuidedExperiments(): ExperimentChallenge[]
  getGlossaryEntries(): ConceptGlossaryEntry[]
  getModes(): ModeDefinition[]
  getPresets(): PresetConfig[]
  getMisconceptionRules(): MisconceptionRule[]

  // AI context — reads from Zustand stores at call time (not a hook)
  buildAIContext(): SimulationContext
  getContextChips(): string[]

  // Simulation lifecycle
  reset(engine: AnyEngine): void
  exportCSV(engine: AnyEngine): void

  // Optional: apply a set of parameter values to the simulation's own store
  // (used by presets and by "Replicate This Study" dataset loading)
  applyParams?(params: Record<string, number | string>): void

  // Optional: snapshot of key scalar values for the timeline scrubber (called at ~10 Hz)
  getTimelineSnapshot?(engine: AnyEngine): Record<string, number>

  // Optional: current params + key outcome metrics for experiment comparison
  getExperimentSnapshot?(engine: AnyEngine): {
    params: Record<string, number | string>
    metrics: Record<string, number>
  }
}
