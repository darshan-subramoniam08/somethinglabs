import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useDiffusionStore } from '../store/diffusionStore'
import { CHAMBER_WIDTH, CHAMBER_HEIGHT } from '../engine/DiffusionTypes'

const GRID_SIZE = 20
const UPDATE_EVERY = 4  // refresh texture every N frames

// Canvas-based density heatmap rendered as a plane texture.
// Color scale: transparent → dark blue (low) → amber/warm (high density).
export function ConcentrationHeatmap({ engineRef }: { engineRef: React.RefObject<{ densityGrid: Float32Array } | null> }) {
  const showHeatmap = useDiffusionStore((s) => s.showHeatmap)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const textureRef = useRef<THREE.CanvasTexture | null>(null)
  const matRef = useRef<THREE.MeshBasicMaterial>(null!)
  const frameRef = useRef(0)

  // Create canvas and texture once
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width  = GRID_SIZE
    c.height = GRID_SIZE
    canvasRef.current = c
    const tex = new THREE.CanvasTexture(c)
    tex.magFilter = THREE.LinearFilter
    tex.minFilter = THREE.LinearFilter
    textureRef.current = tex
    return tex
  }, [])

  useFrame(() => {
    frameRef.current++
    if (frameRef.current % UPDATE_EVERY !== 0) return
    if (!showHeatmap) return
    if (!engineRef.current || !canvasRef.current || !textureRef.current) return

    const grid = engineRef.current.densityGrid
    const c    = canvasRef.current
    const ctx  = c.getContext('2d')!

    // Find max for normalization
    let maxVal = 0
    for (let i = 0; i < grid.length; i++) {
      if (grid[i] > maxVal) maxVal = grid[i]
    }
    if (maxVal < 0.001) return

    const imgData = ctx.createImageData(GRID_SIZE, GRID_SIZE)

    for (let j = 0; j < GRID_SIZE; j++) {
      for (let i = 0; i < GRID_SIZE; i++) {
        const v = grid[j * GRID_SIZE + i] / maxVal  // 0..1
        const idx = (j * GRID_SIZE + i) * 4

        // Color ramp: 0 → transparent dark-blue, 1 → bright amber
        // lerp: low=blue(37,99,235), mid=purple(139,92,246), high=amber(245,158,11)
        let r, g, b, a
        if (v < 0.5) {
          const t = v * 2
          r = Math.round(37  + t * (139 - 37))
          g = Math.round(99  + t * (92  - 99))
          b = Math.round(235 + t * (246 - 235))
          a = Math.round(v * 2 * 160)
        } else {
          const t = (v - 0.5) * 2
          r = Math.round(139 + t * (245 - 139))
          g = Math.round(92  + t * (158 - 92))
          b = Math.round(246 + t * (11  - 246))
          a = Math.round(160 + t * 80)
        }

        imgData.data[idx]     = r
        imgData.data[idx + 1] = g
        imgData.data[idx + 2] = b
        imgData.data[idx + 3] = a
      }
    }

    ctx.putImageData(imgData, 0, 0)
    textureRef.current.needsUpdate = true
  })

  if (!showHeatmap) return null

  return (
    <mesh position={[0, 0, -0.05]}>
      <planeGeometry args={[CHAMBER_WIDTH, CHAMBER_HEIGHT]} />
      <meshBasicMaterial
        ref={matRef}
        map={canvas}
        transparent
        opacity={0.55}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}
