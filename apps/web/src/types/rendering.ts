// Types for the 3D rendering layer

import type { Vec3 } from './physics'

// A vector arrow to render in the scene (force, torque, velocity, etc.)
export interface VectorAnnotation {
  id: string
  origin: Vec3
  direction: Vec3  // magnitude encoded in length
  color: string    // hex
  label?: string
  opacity?: number
}

export type CameraMode = 'orbit' | 'fixed' | 'follow'

export interface SceneConfig {
  camera: {
    mode: CameraMode
    position: Vec3
    target: Vec3
    fov: number
  }
  showGrid: boolean
  showAxes: boolean
  showShadows: boolean
  bloomIntensity: number
}

export interface TrailPoint {
  position: Vec3
  time: number
}
