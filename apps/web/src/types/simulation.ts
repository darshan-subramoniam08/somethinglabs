// Platform-wide simulation types

export type SimulationMode = 'beginner' | 'ap' | 'engineering'

export type PlaybackStatus = 'idle' | 'playing' | 'paused'

// Every simulation plugin exports a descriptor conforming to this
export interface SimulationDescriptor {
  id: string
  name: string
  description: string
  thumbnail?: string
  tags: string[]
  minMode: SimulationMode
  // The root React component for this simulation's full layout
  component: React.ComponentType
}

// Simulation parameter — generic typed config value
export interface SimParam<T = number> {
  key: string
  label: string
  value: T
  min?: T extends number ? number : never
  max?: T extends number ? number : never
  step?: T extends number ? number : never
  unit?: string
  description?: string
  visibleFrom?: SimulationMode
}

// A recorded time-series channel (one physical quantity over time)
export interface DataChannel {
  key: string
  label: string
  unit: string
  color: string  // corresponds to tailwind physics.* tokens
  data: Array<{ t: number; v: number }>
}

// Export-ready experiment record
export interface ExperimentRecord {
  simulationId: string
  startedAt: number
  duration: number
  params: Record<string, number | string | boolean>
  channels: DataChannel[]
}
