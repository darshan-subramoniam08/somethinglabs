import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useDiffusionStore } from '../store/diffusionStore'
import { CHAMBER_HEIGHT, CHAMBER_WIDTH, MEMBRANE_X } from '../engine/DiffusionTypes'

const CX = CHAMBER_WIDTH  / 2
const CY = CHAMBER_HEIGHT / 2
const PORE_COUNT = 8

// Semi-transparent membrane with glowing pore structures.
// Opacity reflects permeability; pores flash when a particle crosses.
export function Membrane() {
  const matRef      = useRef<THREE.MeshBasicMaterial>(null!)
  const glowRef     = useRef<THREE.MeshBasicMaterial>(null!)
  const flashTimer  = useRef(0)

  // Track rapid flux changes as "pore flash" triggers
  const prevFlux = useRef(0)

  useFrame((_, delta) => {
    const { physicsState, params } = useDiffusionStore.getState()
    if (!matRef.current) return

    // Membrane opacity tracks average permeability
    const avgPerm = (params.solutePermeability + params.solventPermeability) / 2
    matRef.current.opacity = 0.18 + avgPerm * 0.25

    // Flash when flux spikes (particles crossing)
    const flux = physicsState?.netFlux ?? 0
    if (Math.abs(flux - prevFlux.current) > 0.5) {
      flashTimer.current = 0.25
    }
    prevFlux.current = flux

    flashTimer.current = Math.max(0, flashTimer.current - delta)

    if (glowRef.current) {
      glowRef.current.opacity = 0.05 + flashTimer.current * 0.6
    }

    // Equilibrium pulse
    if (physicsState?.equilibriumReached && glowRef.current) {
      glowRef.current.opacity = 0.12 + Math.sin(Date.now() * 0.003) * 0.08
    }
  })

  const memX = MEMBRANE_X - CX

  // Generate pore positions along the membrane
  const poreYs = useMemo(() => {
    return Array.from({ length: PORE_COUNT }, (_, i) =>
      ((i + 0.5) / PORE_COUNT) * CHAMBER_HEIGHT - CY
    )
  }, [])

  return (
    <group position={[memX, 0, 0.02]}>
      {/* Main membrane barrier */}
      <mesh>
        <planeGeometry args={[0.15, CHAMBER_HEIGHT]} />
        <meshBasicMaterial
          ref={matRef}
          color="#8b5cf6"
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Glow halo */}
      <mesh>
        <planeGeometry args={[0.5, CHAMBER_HEIGHT]} />
        <meshBasicMaterial
          ref={glowRef}
          color="#8b5cf6"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Pore structures */}
      {poreYs.map((y, i) => (
        <mesh key={i} position={[0, y, 0.01]}>
          <circleGeometry args={[0.12, 12]} />
          <meshBasicMaterial
            color="#a78bfa"
            transparent
            opacity={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}
