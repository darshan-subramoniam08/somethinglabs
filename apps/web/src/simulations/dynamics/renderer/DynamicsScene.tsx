import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useDynamicsStore, type ForceKey } from '../store/dynamicsStore'
import type { DynamicsEngine } from '../engine/DynamicsEngine'
import type { ForceVector } from '../engine/DynamicsTypes'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'

const FORCE_SCALE = 0.05          // world units per newton
const DEG = Math.PI / 180
const BLOCK_HALF = 0.5

const FORCE_COLOR: Record<ForceKey, number> = {
  weight:   0xef4444,  // red
  normal:   0x3b82f6,  // blue
  applied:  0x22c55e,  // green
  friction: 0xf59e0b,  // amber
  net:      0x8b5cf6,  // violet (distinct from the individual forces)
}
const FORCE_LABELS: { key: ForceKey; label: string }[] = [
  { key: 'weight', label: 'Weight (mg)' },
  { key: 'normal', label: 'Normal (N)' },
  { key: 'applied', label: 'Applied (F)' },
  { key: 'friction', label: 'Friction (f)' },
  { key: 'net', label: 'Net force' },
]

function Stepper({ engine }: { engine: DynamicsEngine }) {
  useFrame(() => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    if (status !== 'playing') return
    const steps = Math.max(1, Math.round(timeScale * 2))
    for (let i = 0; i < steps; i++) engine.step()
    useDynamicsStore.getState().setPhysicsState({ ...engine.state, forces: [...engine.state.forces], atwoodForces2: [...engine.state.atwoodForces2] })
    setElapsedTime(engine.state.time)
    tickFrame()
  })
  return null
}

function makeArrow(color: number): THREE.ArrowHelper {
  return new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, color, 0.3, 0.16)
}

// Draws a set of force arrows from a given origin, reading the live force list.
function ForceArrows({ origin, getForces }: { origin: () => THREE.Vector3; getForces: () => ForceVector[] }) {
  const arrows = useMemo(() => {
    const m: Record<string, THREE.ArrowHelper> = {}
    for (const { key } of FORCE_LABELS) m[key] = makeArrow(FORCE_COLOR[key])
    return m
  }, [])

  useFrame(() => {
    const forces = getForces()
    const show = useDynamicsStore.getState().showForce
    const o = origin()
    for (const { key } of FORCE_LABELS) {
      const arrow = arrows[key]
      const f = forces.find((x) => x.key === key)
      const visible = !!f && show[key] && f.magnitude > 0.5
      arrow.visible = visible
      if (!visible || !f) continue
      arrow.position.copy(o).setZ(key === 'net' ? 0.5 : 0.3)
      arrow.setDirection(new THREE.Vector3(f.vec.x, f.vec.y, 0).normalize())
      const len = Math.max(0.35, f.magnitude * FORCE_SCALE)
      arrow.setLength(len, Math.min(0.35, len * 0.3), Math.min(0.18, len * 0.16))
    }
  })

  return <>{FORCE_LABELS.map(({ key }) => <primitive key={key} object={arrows[key]} />)}</>
}

// ── Block + incline scene ──
function BlockScene({ engine }: { engine: DynamicsEngine }) {
  const inclineAngle = useDynamicsStore((s) => s.params.inclineAngle)
  const th = inclineAngle * DEG
  const tangent = useMemo(() => new THREE.Vector3(Math.cos(th), Math.sin(th), 0), [th])
  const normalU = useMemo(() => new THREE.Vector3(-Math.sin(th), Math.cos(th), 0), [th])
  const PIVOT = useMemo(() => new THREE.Vector3(-5, -3, 0), [])

  const blockRef = useRef<THREE.Mesh>(null!)
  const BLOCK_START = 4.5

  const blockOrigin = () => {
    const s = engine.state.position
    return PIVOT.clone().addScaledVector(tangent, BLOCK_START + s).addScaledVector(normalU, BLOCK_HALF)
  }

  useFrame(() => {
    if (!blockRef.current) return
    const o = blockOrigin()
    blockRef.current.position.set(o.x, o.y, 0.1)
    blockRef.current.rotation.z = th
  })

  // Surface line (incline)
  const surfaceEnd = PIVOT.clone().addScaledVector(tangent, 14)

  return (
    <group>
      {/* ground / incline surface */}
      <mesh position={[(PIVOT.x + surfaceEnd.x) / 2, (PIVOT.y + surfaceEnd.y) / 2, -0.1]} rotation={[0, 0, th]}>
        <planeGeometry args={[14, 0.25]} />
        <meshBasicMaterial color="#334155" />
      </mesh>
      {/* filled wedge below surface for incline feel */}
      <mesh position={[(PIVOT.x + surfaceEnd.x) / 2, (PIVOT.y + surfaceEnd.y) / 2 - 2, -0.15]} rotation={[0, 0, th]}>
        <planeGeometry args={[14, 4]} />
        <meshBasicMaterial color="#0e1622" />
      </mesh>
      {/* block */}
      <mesh ref={blockRef}>
        <planeGeometry args={[2 * BLOCK_HALF, 2 * BLOCK_HALF]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      <ForceArrows origin={blockOrigin} getForces={() => engine.state.forces} />
    </group>
  )
}

// ── Atwood machine scene ──
function AtwoodScene({ engine }: { engine: DynamicsEngine }) {
  const b1 = useRef<THREE.Mesh>(null!)
  const b2 = useRef<THREE.Mesh>(null!)
  const PULLEY = useMemo(() => new THREE.Vector3(0, 3.5, 0), [])
  const X1 = -2.2, X2 = 2.2

  const o1 = () => new THREE.Vector3(X1, 0 + engine.state.position, 0)
  const o2 = () => new THREE.Vector3(X2, 0 - engine.state.position, 0)

  useFrame(() => {
    const p1 = o1(), p2 = o2()
    if (b1.current) b1.current.position.set(p1.x, p1.y, 0.1)
    if (b2.current) b2.current.position.set(p2.x, p2.y, 0.1)
  })

  return (
    <group>
      {/* pulley */}
      <mesh position={[PULLEY.x, PULLEY.y, 0]}>
        <circleGeometry args={[0.5, 24]} />
        <meshBasicMaterial color="#64748b" />
      </mesh>
      {/* strings */}
      <mesh position={[X1, (PULLEY.y) / 2, -0.05]}>
        <planeGeometry args={[0.04, PULLEY.y + 4]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[X2, (PULLEY.y) / 2, -0.05]}>
        <planeGeometry args={[0.04, PULLEY.y + 4]} />
        <meshBasicMaterial color="#94a3b8" />
      </mesh>
      {/* blocks */}
      <mesh ref={b1}><planeGeometry args={[1.1, 1.1]} /><meshBasicMaterial color="#22d3ee" /></mesh>
      <mesh ref={b2}><planeGeometry args={[1.1, 1.1]} /><meshBasicMaterial color="#f59e0b" /></mesh>
      <ForceArrows origin={o1} getForces={() => engine.state.forces} />
      <ForceArrows origin={o2} getForces={() => engine.state.atwoodForces2} />
    </group>
  )
}

function ForceLegend() {
  const show = useDynamicsStore((s) => s.showForce)
  const toggle = useDynamicsStore((s) => s.toggleForce)
  return (
    <div className="absolute top-3 right-3 flex flex-col gap-1 pointer-events-auto items-end">
      {FORCE_LABELS.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => toggle(key)}
          className={`flex items-center gap-1.5 text-2xs px-2 py-1 rounded-md border transition-all ${show[key] ? 'bg-surface-2/80 border-surface-4/60 text-text-secondary' : 'bg-surface-2/40 border-surface-4/30 text-text-muted opacity-50'}`}
        >
          <span className="w-2.5 h-0.5 rounded" style={{ backgroundColor: `#${FORCE_COLOR[key].toString(16).padStart(6, '0')}` }} />
          {label}
        </button>
      ))}
    </div>
  )
}

export function DynamicsScene({ engine }: { engine: AnyEngine }) {
  const dynEngine = engine as unknown as DynamicsEngine
  const scenario = useDynamicsStore((s) => s.params.scenario)

  return (
    <div className="relative w-full h-full">
      <Canvas
        className="w-full h-full"
        orthographic
        camera={{ position: [0, 0, 10], zoom: 46, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <Stepper engine={dynEngine} />
        <ambientLight intensity={0.9} />
        {scenario === 'atwood' ? <AtwoodScene engine={dynEngine} /> : <BlockScene engine={dynEngine} />}
      </Canvas>
      <ForceLegend />
    </div>
  )
}
