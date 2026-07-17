import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useGeneticsStore } from '../store/geneticsStore'
import { GENETICS_DOT_COUNT, type Genotype } from '../engine/GeneticsTypes'
import type { GeneticsEngine } from '../engine/GeneticsEngine'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import { PunnettGrid } from '../components/PunnettGrid'

const FIELD_W = 18
const FIELD_H = 11

const GENO_COLOR: Record<Genotype, THREE.Color> = {
  AA: new THREE.Color('#3b82f6'), // homozygous dominant — blue
  Aa: new THREE.Color('#8b5cf6'), // heterozygous — violet
  aa: new THREE.Color('#f59e0b'), // homozygous recessive — amber
}

function HWStepper({ engine }: { engine: GeneticsEngine }) {
  useFrame((_, rawDelta) => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    if (status !== 'playing') return
    engine.step(Math.min(rawDelta, 0.05) * timeScale)
    useGeneticsStore.getState().setPhysicsState({
      punnett: engine.state.punnett,
      hw: { ...engine.state.hw, dots: [...engine.state.hw.dots], history: [...engine.state.hw.history] },
    })
    setElapsedTime(engine.state.hw.generation)
    tickFrame()
  })
  return null
}

interface Drift { x: number; y: number; vx: number; vy: number }

function Population({ engine }: { engine: GeneticsEngine }) {
  const meshRef = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const drift = useMemo<Drift[]>(() => Array.from({ length: GENETICS_DOT_COUNT }, () => ({
    x: (Math.random() - 0.5) * FIELD_W,
    y: (Math.random() - 0.5) * FIELD_H,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2,
  })), [])

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current
    if (!mesh) return
    const delta = Math.min(rawDelta, 0.05)
    const dots = engine.state.hw.dots
    for (let i = 0; i < GENETICS_DOT_COUNT; i++) {
      const d = drift[i]
      d.x += d.vx * delta; d.y += d.vy * delta
      if (d.x < -FIELD_W / 2 || d.x > FIELD_W / 2) { d.vx *= -1; d.x = THREE.MathUtils.clamp(d.x, -FIELD_W / 2, FIELD_W / 2) }
      if (d.y < -FIELD_H / 2 || d.y > FIELD_H / 2) { d.vy *= -1; d.y = THREE.MathUtils.clamp(d.y, -FIELD_H / 2, FIELD_H / 2) }
      dummy.position.set(d.x, d.y, 0)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, GENO_COLOR[dots[i] ?? 'Aa'])
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, GENETICS_DOT_COUNT]}>
      <circleGeometry args={[0.32, 20]} />
      <meshBasicMaterial />
    </instancedMesh>
  )
}

function GenotypeLegend() {
  const items: { g: Genotype; label: string }[] = [
    { g: 'AA', label: 'AA (homozygous dominant)' },
    { g: 'Aa', label: 'Aa (heterozygous)' },
    { g: 'aa', label: 'aa (homozygous recessive)' },
  ]
  return (
    <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
      {items.map(({ g, label }) => (
        <div key={g} className="flex items-center gap-1.5 text-2xs px-2 py-1 rounded-md bg-surface-2/70 border border-surface-4/50 text-text-secondary">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: `#${GENO_COLOR[g].getHexString()}` }} />
          {label}
        </div>
      ))}
    </div>
  )
}

export function GeneticsScene({ engine }: { engine: AnyEngine }) {
  const genEngine = engine as unknown as GeneticsEngine
  const subMode = useGeneticsStore((s) => s.params.subMode)

  if (subMode === 'punnett') {
    return <PunnettGrid />
  }

  return (
    <div className="relative w-full h-full">
      <Canvas
        className="w-full h-full"
        orthographic
        camera={{ position: [0, 0, 10], zoom: 42, near: 0.1, far: 100 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true }}
      >
        <HWStepper engine={genEngine} />
        <ambientLight intensity={1} />
        <mesh position={[0, 0, -0.2]}>
          <planeGeometry args={[FIELD_W + 1, FIELD_H + 1]} />
          <meshBasicMaterial color="#0a0f1a" />
        </mesh>
        <Population engine={genEngine} />
      </Canvas>
      <GenotypeLegend />
    </div>
  )
}
