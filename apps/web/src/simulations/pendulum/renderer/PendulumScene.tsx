import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useUIStore } from '@/stores/uiStore'
import { usePendulumStore } from '../store/pendulumStore'
import type { PendulumEngine } from '../engine/PendulumEngine'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'

const PIVOT_Y = 4
const LEN_SCALE = 3
const MAX_TRAIL = 60   // trail buffer capacity (pre-allocated once)

function PendulumStepper({ engine }: { engine: PendulumEngine }) {
  useFrame(() => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    if (status !== 'playing') return
    const steps = Math.max(1, Math.round(timeScale * 8))
    for (let i = 0; i < steps; i++) engine.step()
    usePendulumStore.getState().setPhysicsState({ ...engine.state, history: engine.state.history })
    setElapsedTime(engine.state.time)
    tickFrame()
  })
  return null
}

function bobPos(theta: number, Lw: number): [number, number] {
  return [Lw * Math.sin(theta), PIVOT_Y - Lw * Math.cos(theta)]
}

function Pendulum({ engine }: { engine: PendulumEngine }) {
  const showVel = useUIStore((s) => s.mode) !== 'beginner'
  const rodRef  = useRef<THREE.Mesh>(null!)
  const bobRef  = useRef<THREE.Mesh>(null!)
  const velArrow = useMemo(() => new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x22d3ee, 0.28, 0.15), [])
  const velRef  = useRef<THREE.ArrowHelper>(null!)

  // Trail: pre-allocate a fixed-size buffer once and update the draw range each
  // frame. Avoids setFromPoints re-sizing a growing buffer (which warns every frame).
  const trailPts = useRef<{ x: number; y: number }[]>([])
  const trailGeom = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX_TRAIL * 3), 3))
    g.setDrawRange(0, 0)
    return g
  }, [])
  const trailLine = useMemo(
    () => new THREE.Line(trailGeom, new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.35 })),
    [trailGeom],
  )

  useFrame(() => {
    const { params } = usePendulumStore.getState()
    const st = engine.state
    const Lw = params.length * LEN_SCALE
    const [bx, by] = bobPos(st.theta, Lw)

    // Rod: from pivot to bob (position at midpoint, rotated)
    const midX = bx / 2, midY = (PIVOT_Y + by) / 2
    rodRef.current.position.set(midX, midY, 0)
    rodRef.current.scale.set(1, Lw, 1)
    rodRef.current.rotation.z = st.theta

    // Bob: size ∝ mass, colour brightens with speed
    const bobR = 0.25 + params.mass * 0.12
    bobRef.current.position.set(bx, by, 0.1)
    bobRef.current.scale.setScalar(bobR)
    const speed = Math.abs(st.omega) * params.length
    const mat = bobRef.current.material as THREE.MeshBasicMaterial
    mat.color.setHSL(0.09, 0.9, Math.min(0.75, 0.4 + speed * 0.08))

    // Trail: append the bob position and write into the pre-allocated buffer.
    const pts = trailPts.current
    pts.push({ x: bx, y: by })
    if (pts.length > MAX_TRAIL) pts.shift()
    const posAttr = trailGeom.getAttribute('position') as THREE.BufferAttribute
    const arr = posAttr.array as Float32Array
    for (let i = 0; i < pts.length; i++) {
      arr[i * 3] = pts[i].x
      arr[i * 3 + 1] = pts[i].y
      arr[i * 3 + 2] = 0
    }
    // Only draw once there are ≥2 points to connect (a single point renders nothing).
    trailGeom.setDrawRange(0, pts.length >= 2 ? pts.length : 0)
    posAttr.needsUpdate = true

    // Velocity vector tangent to the swing
    const tangent = new THREE.Vector3(Math.cos(st.theta), Math.sin(st.theta), 0).multiplyScalar(Math.sign(st.omega) || 1)
    velRef.current.visible = showVel && Math.abs(st.omega) > 0.05
    velRef.current.position.set(bx, by, 0.2)
    velRef.current.setDirection(tangent)
    velRef.current.setLength(Math.min(3, Math.abs(st.omega) * params.length * 0.4 + 0.3), 0.28, 0.15)
  })

  return (
    <group>
      {/* equilibrium reference line straight down */}
      <Line points={[new THREE.Vector3(0, PIVOT_Y, -0.1), new THREE.Vector3(0, PIVOT_Y - 3.2 * LEN_SCALE, -0.1)]} color="#334155" lineWidth={1} dashed dashSize={0.2} gapSize={0.2} />
      {/* pivot */}
      <mesh position={[0, PIVOT_Y, 0.2]}>
        <circleGeometry args={[0.18, 16]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      {/* rod (unit-height plane scaled in Y) */}
      <mesh ref={rodRef}>
        <planeGeometry args={[0.06, 1]} />
        <meshBasicMaterial color="#64748b" />
      </mesh>
      {/* bob */}
      <mesh ref={bobRef}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      {/* trail — pre-allocated fixed-size buffer, updated via draw range */}
      <primitive object={trailLine} />
      <primitive ref={velRef} object={velArrow} />
    </group>
  )
}

function EnergyBars({ engine }: { engine: PendulumEngine }) {
  const keRef = useRef<THREE.Mesh>(null!)
  const peRef = useRef<THREE.Mesh>(null!)
  const BAR_X = 8
  const BAR_MAX_H = 8

  useFrame(() => {
    const e = engine.state.energy
    const denom = e.total > 1e-6 ? e.total : 1
    const keH = (e.kinetic / denom) * BAR_MAX_H
    const peH = (e.potential / denom) * BAR_MAX_H
    keRef.current.scale.set(1, Math.max(0.001, keH), 1)
    keRef.current.position.set(BAR_X, -4 + keH / 2, 0)
    peRef.current.scale.set(1, Math.max(0.001, peH), 1)
    peRef.current.position.set(BAR_X + 1.2, -4 + peH / 2, 0)
  })

  return (
    <group>
      {/* Total-energy reference line */}
      <Line points={[new THREE.Vector3(BAR_X - 0.7, 4, 0), new THREE.Vector3(BAR_X + 1.9, 4, 0)]} color="#22d3ee" lineWidth={1} dashed dashSize={0.2} gapSize={0.15} />
      <mesh ref={keRef}>
        <planeGeometry args={[0.8, 1]} />
        <meshBasicMaterial color="#3b82f6" />
      </mesh>
      <mesh ref={peRef}>
        <planeGeometry args={[0.8, 1]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
    </group>
  )
}

export function PendulumScene({ engine }: { engine: AnyEngine }) {
  const pendEngine = engine as unknown as PendulumEngine
  return (
    <Canvas
      className="w-full h-full"
      orthographic
      camera={{ position: [0, 0, 10], zoom: 40, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true }}
    >
      <PendulumStepper engine={pendEngine} />
      <ambientLight intensity={0.9} />
      <Pendulum engine={pendEngine} />
      <EnergyBars engine={pendEngine} />
    </Canvas>
  )
}
