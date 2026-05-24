import type { Vec2, Vec3 } from '@/types/physics'

export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v))

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

export const degToRad = (deg: number): number => (deg * Math.PI) / 180
export const radToDeg = (rad: number): number => (rad * 180) / Math.PI

export const vec2Mag = (v: Vec2): number => Math.sqrt(v.x * v.x + v.y * v.y)
export const vec3Mag = (v: Vec3): number =>
  Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z)

export const vec3Cross = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
})

export const vec3Dot = (a: Vec3, b: Vec3): number =>
  a.x * b.x + a.y * b.y + a.z * b.z

// Round to n significant figures
export const sigFigs = (v: number, n: number): number => {
  if (v === 0) return 0
  const d = Math.ceil(Math.log10(Math.abs(v)))
  const factor = Math.pow(10, n - d)
  return Math.round(v * factor) / factor
}

// Format a number for scientific display
export const formatSci = (v: number, decimals = 3): string => {
  if (Math.abs(v) === 0) return '0'
  if (Math.abs(v) < 1e-3 || Math.abs(v) >= 1e5) {
    return v.toExponential(decimals)
  }
  return v.toFixed(decimals)
}
