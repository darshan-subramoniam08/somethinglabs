import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useEnzymeStore } from '../store/enzymeStore'
import type { EnzymeEngine } from '../engine/EnzymeEngine'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'

const FIELD_W = 20
const FIELD_H = 12
const ENZYME_COUNT = 10
const MOLECULE_CAP = 160
const CONC_SCALE = 16   // molecules shown per mM

function EnzymeStepper({ engine }: { engine: EnzymeEngine }) {
  useFrame(() => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    if (status !== 'playing') return
    const steps = Math.max(1, Math.round(timeScale * 4))
    for (let i = 0; i < steps; i++) engine.step()
    useEnzymeStore.getState().setPhysicsState({ ...engine.state, history: engine.state.history })
    setElapsedTime(engine.state.time)
    tickFrame()
  })
  return null
}

interface Drift { x: number; y: number; vx: number; vy: number }

function makeDrift(n: number, xMin: number, xMax: number): Drift[] {
  return Array.from({ length: n }, () => ({
    x: xMin + Math.random() * (xMax - xMin),
    y: (Math.random() - 0.5) * FIELD_H,
    vx: (Math.random() - 0.5) * 1.5,
    vy: (Math.random() - 0.5) * 1.5,
  }))
}

// Drifting molecule pool (substrate triangles / product squares) whose visible
// count tracks a live concentration reader.
function Molecules({
  cap, color, sides, radius, xMin, xMax, read,
}: {
  cap: number; color: string; sides: number; radius: number
  xMin: number; xMax: number; read: () => number
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null!)
  const drift   = useMemo(() => makeDrift(cap, xMin, xMax), [cap, xMin, xMax])
  const dummy   = useMemo(() => new THREE.Object3D(), [])

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current
    if (!mesh) return
    const delta = Math.min(rawDelta, 0.05)
    const target = Math.min(cap, Math.max(0, Math.round(read() * CONC_SCALE)))
    for (let i = 0; i < cap; i++) {
      const d = drift[i]
      d.x += d.vx * delta; d.y += d.vy * delta
      if (d.x < xMin || d.x > xMax) { d.vx *= -1; d.x = THREE.MathUtils.clamp(d.x, xMin, xMax) }
      if (d.y < -FIELD_H / 2 || d.y > FIELD_H / 2) { d.vy *= -1; d.y = THREE.MathUtils.clamp(d.y, -FIELD_H / 2, FIELD_H / 2) }
      dummy.position.set(d.x, d.y, 0.1)
      dummy.rotation.z = sides === 4 ? Math.PI / 4 : 0
      dummy.scale.setScalar(i < target ? 1 : 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, cap]}>
      <circleGeometry args={[radius, sides]} />
      <meshBasicMaterial color={color} />
    </instancedMesh>
  )
}

// Row of enzymes; the first ⌈saturation·N⌉ glow "occupied".
function Enzymes({ engine }: { engine: EnzymeEngine }) {
  const groupRef = useRef<THREE.Group>(null!)
  useFrame(() => {
    const grp = groupRef.current
    if (!grp) return
    const occupied = Math.round(engine.saturation() * ENZYME_COUNT)
    grp.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh
      const mat = mesh.material as THREE.MeshBasicMaterial
      mat.color.set(i < occupied ? '#f59e0b' : '#3a4a5a')
    })
  })
  return (
    <group ref={groupRef}>
      {Array.from({ length: ENZYME_COUNT }, (_, i) => {
        const col = i % 5
        const row = Math.floor(i / 5)
        return (
          <mesh key={i} position={[-4 + col * 2, row === 0 ? 2.5 : -2.5, 0]}>
            <circleGeometry args={[0.7, 24]} />
            <meshBasicMaterial color="#3a4a5a" />
          </mesh>
        )
      })}
    </group>
  )
}

function RateGauge() {
  const rate = useEnzymeStore((s) => s.physicsState?.reactionRate ?? 0)
  const vmax = useEnzymeStore((s) => s.physicsState?.vmax ?? 1)
  const frac = vmax > 0 ? Math.min(1, rate / vmax) : 0
  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
      <div className="px-3 py-2 rounded-xl bg-surface-2/85 border border-surface-4/60 backdrop-blur-md">
        <p className="text-2xs text-text-muted text-center mb-1">Reaction rate  v</p>
        <p className="text-sm font-bold font-mono text-accent-amber text-center tabular-nums">
          {rate.toFixed(3)} <span className="text-2xs text-text-muted">mM/s</span>
        </p>
        <div className="mt-1.5 w-32 h-1.5 rounded-full bg-surface-4/60 overflow-hidden">
          <div className="h-full bg-accent-amber transition-all duration-150" style={{ width: `${frac * 100}%` }} />
        </div>
        <p className="text-2xs text-text-muted text-center mt-1">{(frac * 100).toFixed(0)}% of Vmax</p>
      </div>
    </div>
  )
}

export function EnzymeScene({ engine }: { engine: AnyEngine }) {
  const enzEngine = engine as unknown as EnzymeEngine
  return (
    <div className="relative w-full h-full">
      <Canvas
        className="w-full h-full"
        orthographic
        camera={{ position: [0, 0, 10], zoom: 34, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <EnzymeStepper engine={enzEngine} />
        <ambientLight intensity={0.9} />
        <mesh position={[0, 0, -0.2]}>
          <planeGeometry args={[FIELD_W + 0.6, FIELD_H + 0.6]} />
          <meshBasicMaterial color="#0a1016" transparent opacity={0.9} side={THREE.DoubleSide} />
        </mesh>
        {/* substrate: green triangles on the left */}
        <Molecules cap={MOLECULE_CAP} color="#34d399" sides={3} radius={0.18} xMin={-9} xMax={-1}
          read={() => enzEngine.state.substrateConc} />
        {/* product: cyan squares on the right */}
        <Molecules cap={MOLECULE_CAP} color="#22d3ee" sides={4} radius={0.16} xMin={1} xMax={9}
          read={() => enzEngine.state.productConc} />
        <Enzymes engine={enzEngine} />
      </Canvas>
      <RateGauge />
    </div>
  )
}
