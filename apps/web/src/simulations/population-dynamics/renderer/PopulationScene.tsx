import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { usePopulationStore } from '../store/populationStore'
import type { PopulationEngine } from '../engine/PopulationEngine'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'

const FIELD_W = 20
const FIELD_H = 12
const PREY_CAP = 520
const PRED_CAP = 220

// Advances the ODE each frame while playing and mirrors state into the store.
function PopulationStepper({ engine }: { engine: PopulationEngine }) {
  useFrame(() => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    if (status !== 'playing') return

    const steps = Math.max(1, Math.round(timeScale * 4))
    for (let i = 0; i < steps; i++) engine.step()

    usePopulationStore.getState().setPhysicsState({ ...engine.state, history: engine.state.history })
    setElapsedTime(engine.state.time)
    tickFrame()
  })
  return null
}

interface DriftDot { x: number; y: number; vx: number; vy: number }

function makeDots(n: number): DriftDot[] {
  return Array.from({ length: n }, () => ({
    x: (Math.random() - 0.5) * FIELD_W,
    y: (Math.random() - 0.5) * FIELD_H,
    vx: (Math.random() - 0.5) * 2,
    vy: (Math.random() - 0.5) * 2,
  }))
}

// Instanced pool of drifting organisms; visible count tracks the ODE solution.
function Organisms({
  cap,
  color,
  radius,
  read,
}: {
  cap: number
  color: string
  radius: number
  read: () => number
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null!)
  const dots    = useMemo(() => makeDots(cap), [cap])
  const dummy   = useMemo(() => new THREE.Object3D(), [])

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current
    if (!mesh) return
    const delta = Math.min(rawDelta, 0.05)
    const target = Math.min(cap, Math.round(read()))

    for (let i = 0; i < cap; i++) {
      const d = dots[i]
      // gentle bounded random walk
      d.x += d.vx * delta
      d.y += d.vy * delta
      if (d.x < -FIELD_W / 2 || d.x > FIELD_W / 2) { d.vx *= -1; d.x = THREE.MathUtils.clamp(d.x, -FIELD_W / 2, FIELD_W / 2) }
      if (d.y < -FIELD_H / 2 || d.y > FIELD_H / 2) { d.vy *= -1; d.y = THREE.MathUtils.clamp(d.y, -FIELD_H / 2, FIELD_H / 2) }
      if (Math.random() < 0.02) { d.vx += (Math.random() - 0.5) * 0.6; d.vy += (Math.random() - 0.5) * 0.6 }

      dummy.position.set(d.x, d.y, 0)
      dummy.scale.setScalar(i < target ? 1 : 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, cap]}>
      <circleGeometry args={[radius, 16]} />
      <meshBasicMaterial color={color} />
    </instancedMesh>
  )
}

function FieldFrame() {
  return (
    <mesh position={[0, 0, -0.2]}>
      <planeGeometry args={[FIELD_W + 0.6, FIELD_H + 0.6]} />
      <meshBasicMaterial color="#07120a" transparent opacity={0.9} side={THREE.DoubleSide} />
    </mesh>
  )
}

export function PopulationScene({ engine }: { engine: AnyEngine }) {
  const popEngine = engine as unknown as PopulationEngine

  return (
    <Canvas
      className="w-full h-full"
      orthographic
      camera={{ position: [0, 0, 10], zoom: 34, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true }}
    >
      <PopulationStepper engine={popEngine} />
      <ambientLight intensity={0.8} />
      <FieldFrame />
      <Organisms cap={PREY_CAP} color="#34d399" radius={0.16} read={() => popEngine.state.prey} />
      <Organisms cap={PRED_CAP} color="#f87171" radius={0.22} read={() => popEngine.state.predators} />
    </Canvas>
  )
}
