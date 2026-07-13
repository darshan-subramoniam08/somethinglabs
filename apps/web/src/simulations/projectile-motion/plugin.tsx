import type {
  SimulationPlugin,
  ComponentRegistration,
  ModeDefinition,
  PresetConfig,
  AnyEngine,
} from '@/core/simulation/SimulationPlugin'
import { ProjectileEngine } from './engine/ProjectileEngine'
import { DEFAULT_PARAMS } from './engine/ProjectileTypes'
import { ProjectileScene } from './renderer/ProjectileScene'
import { ProjectileControlPanel } from './components/ControlPanel'
import { ProjectileGraphsPanel } from './components/GraphsPanel'
import { ProjectileMeasurementPanel } from './components/MeasurementPanel'
import { ProjectileAIPanel, ProjectileAIIndicator } from './components/AIPanel'
import { ProjectileLifecycle } from './LifecycleComponent'
import { PROJECTILE_CHALLENGES } from './ai/ProjectileChallenges'
import { GuidedExperimentPanel } from '@/shared/components/scientific/GuidedExperimentPanel'
import { useProjectileStore } from './store/projectileStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'

function ProjectileGuidedPanel() {
  return <GuidedExperimentPanel challenges={PROJECTILE_CHALLENGES} />
}

export const ProjectileMotionPlugin: SimulationPlugin = {
  id: 'projectile-motion',

  metadata: {
    id:          'projectile-motion',
    title:       'Projectile Motion',
    subtitle:    'Trajectories, Launch Angle & Air Resistance',
    discipline:  'physics',
    icon:        '🎯',
    description: 'Launch projectiles and discover why 45° maximizes range, how air resistance reshapes the arc, and how gravity on other worlds changes everything.',
    difficulty:  'introductory',
    tags:        ['physics', 'kinematics', 'projectile', 'trajectory', 'mechanics', 'drag'],
  },

  createEngine(): AnyEngine {
    return new ProjectileEngine(DEFAULT_PARAMS) as unknown as AnyEngine
  },

  SceneComponent:     ProjectileScene,
  LifecycleComponent: ProjectileLifecycle,

  getPanels(): ComponentRegistration[] {
    return [
      { id: 'proj-controls',     title: 'Controls',       component: ProjectileControlPanel,   sidebar: 'left',  order: 0, collapsible: false, defaultOpen: true },
      { id: 'proj-experiments',  title: 'Investigations', component: ProjectileGuidedPanel,     sidebar: 'left',  order: 1, collapsible: true,  defaultOpen: false },
      { id: 'proj-measurements', title: 'Measurements',   component: ProjectileMeasurementPanel, sidebar: 'right', order: 0, collapsible: false, defaultOpen: true },
      { id: 'proj-graphs',       title: 'Graphs',         component: ProjectileGraphsPanel,     sidebar: 'right', order: 1, collapsible: false, defaultOpen: true },
      { id: 'proj-ai',           title: 'AI Mentor',      component: ProjectileAIPanel,         sidebar: 'right', order: 2, collapsible: true,  defaultOpen: true, variant: 'elevated', HeaderActions: ProjectileAIIndicator },
    ]
  },

  getGraphConfigs() { return [] },
  getGuidedExperiments() { return PROJECTILE_CHALLENGES },
  getGlossaryEntries() { return [] },

  getModes(): ModeDefinition[] {
    return [
      { id: 'beginner',    label: 'Beginner',    color: '#10b981', description: 'Angle, speed, and gravity' },
      { id: 'ap',          label: 'AP Physics',  color: '#22d3ee', description: 'Mass, air resistance, kinematic equations' },
      { id: 'engineering', label: 'Engineering', color: '#8b5cf6', description: 'Drag coefficient, terminal velocity, component analysis' },
    ]
  },

  getPresets(): PresetConfig[] {
    return [
      { id: 'max-range', label: 'Max Range',   description: '45° launch, no drag', params: { launchAngle: 45, launchSpeed: 30, gravity: 9.81, airResistance: 0 }, recommendedMode: 'beginner' },
      { id: 'moon-shot', label: 'Moon Shot',   description: 'Low-gravity launch', params: { launchAngle: 45, launchSpeed: 25, gravity: 1.62 }, recommendedMode: 'ap' },
    ]
  },

  getMisconceptionRules() { return [] },

  buildAIContext(): SimulationContext {
    const { physicsState, params } = useProjectileStore.getState()
    const { status } = useSimulationStore.getState()
    return {
      simulationId: 'projectile-motion',
      snapshot: physicsState
        ? {
            x: physicsState.x, y: physicsState.y, vx: physicsState.vx, vy: physicsState.vy,
            time: physicsState.time, maxHeight: physicsState.maxHeight, range: physicsState.range,
            hasLanded: physicsState.hasLanded ? 1 : 0,
          }
        : null,
      params: {
        launchAngle:     params.launchAngle,
        launchSpeed:     params.launchSpeed,
        mass:            params.mass,
        gravity:         params.gravity,
        airResistance:   params.airResistance ? 'on' : 'off',
        dragCoefficient: params.dragCoefficient,
      },
      recentActions: [],
      mode:          'beginner',
      isRunning:     status === 'playing',
    }
  },

  getContextChips() { return [] },

  getTimelineSnapshot(engine: AnyEngine): Record<string, number> {
    const eng = engine as unknown as ProjectileEngine
    return { x: eng.state.x, y: eng.state.y, speed: Math.hypot(eng.state.vx, eng.state.vy) }
  },

  getExperimentSnapshot(_engine: AnyEngine) {
    const { params, physicsState } = useProjectileStore.getState()
    return {
      params: { launchAngle: params.launchAngle, launchSpeed: params.launchSpeed, gravity: params.gravity, airResistance: params.airResistance ? 'on' : 'off' },
      metrics: { range: physicsState?.range ?? 0, maxHeight: physicsState?.maxHeight ?? 0, flightTime: physicsState?.flightTime ?? 0 },
    }
  },

  reset(engine: AnyEngine): void {
    const eng = engine as unknown as ProjectileEngine
    const { params } = useProjectileStore.getState()
    eng.reset(params)
    useProjectileStore.getState().resetPhysics()
    useSimulationStore.getState().reset()
  },

  exportCSV(engine: AnyEngine): void {
    const eng = engine as unknown as ProjectileEngine
    const headers = 'x,y\n'
    const body = eng.state.trajectory.map((p) => `${p.x.toFixed(3)},${p.y.toFixed(3)}`).join('\n') + '\n'
    const blob = new Blob([headers + body], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = `projectile-motion-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
