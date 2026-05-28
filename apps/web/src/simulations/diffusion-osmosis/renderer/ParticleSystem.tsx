import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useDiffusionStore } from '../store/diffusionStore'
import { CHAMBER_WIDTH, CHAMBER_HEIGHT } from '../engine/DiffusionTypes'

// Solute = warm amber glow; solvent = cool cyan
const SOLUTE_COLOR  = new THREE.Color('#f59e0b')
const SOLVENT_COLOR = new THREE.Color('#22d3ee')

// World-space centering: origin at chamber center
const CX = CHAMBER_WIDTH  / 2
const CY = CHAMBER_HEIGHT / 2

function worldToScene(x: number, y: number, z = 0) {
  return new THREE.Vector3(x - CX, y - CY, z)
}

const MAX_PARTICLES = 2000

export function ParticleSystem() {
  const soluteRef  = useRef<THREE.InstancedMesh>(null!)
  const solventRef = useRef<THREE.InstancedMesh>(null!)
  useDiffusionStore((s) => s.showTrails)  // subscribed for future trail rendering

  // Geometry shared across all instances
  const soluteGeo  = useMemo(() => new THREE.CircleGeometry(0.2, 8), [])
  const solventGeo = useMemo(() => new THREE.CircleGeometry(0.13, 8), [])

  // Materials
  const soluteMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: SOLUTE_COLOR,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  }), [])
  const solventMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: SOLVENT_COLOR,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  }), [])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const colorArr = useMemo(() => new THREE.Color(), [])

  useFrame(() => {
    const { physicsState } = useDiffusionStore.getState()
    if (!physicsState) return

    const { particles } = physicsState
    const solutes  = particles.filter((p) => p.type === 'solute')
    const solvents = particles.filter((p) => p.type === 'solvent')

    // Update solute instances
    if (soluteRef.current) {
      const mesh = soluteRef.current
      mesh.count = Math.min(solutes.length, MAX_PARTICLES)
      for (let i = 0; i < mesh.count; i++) {
        const p = solutes[i]
        const pos = worldToScene(p.x, p.y, 0.01)
        dummy.position.copy(pos)
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)

        // Speed → glow brightness
        const speed  = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
        const bright = 0.55 + Math.min(speed * 0.4, 0.45)
        colorArr.setHSL(0.1, 0.9, bright)
        mesh.setColorAt(i, colorArr)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }

    // Update solvent instances
    if (solventRef.current) {
      const mesh = solventRef.current
      mesh.count = Math.min(solvents.length, MAX_PARTICLES)
      for (let i = 0; i < mesh.count; i++) {
        const p = solvents[i]
        const pos = worldToScene(p.x, p.y, 0.005)
        dummy.position.copy(pos)
        dummy.scale.setScalar(1)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)

        const speed  = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
        const bright = 0.45 + Math.min(speed * 0.3, 0.35)
        colorArr.setHSL(0.55, 0.85, bright)
        mesh.setColorAt(i, colorArr)
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  })

  return (
    <group>
      <instancedMesh ref={soluteRef}  args={[soluteGeo,  soluteMat,  MAX_PARTICLES]} />
      <instancedMesh ref={solventRef} args={[solventGeo, solventMat, MAX_PARTICLES]} />
    </group>
  )
}
