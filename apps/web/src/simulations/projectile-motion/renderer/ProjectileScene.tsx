import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useUIStore } from '@/stores/uiStore'
import { useProjectileStore } from '../store/projectileStore'
import { analyticRange, analyticMaxHeight } from '../engine/ProjectileTypes'
import type { ProjectileEngine } from '../engine/ProjectileEngine'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'

const ORIGIN_X = -11
const ORIGIN_Y = -6
const VIEW_W = 22
const VIEW_H = 13

function useWorldScale() {
  const params = useProjectileStore((s) => s.params)
  const range  = analyticRange(params.launchSpeed, params.launchAngle, params.gravity)
  const height = analyticMaxHeight(params.launchSpeed, params.launchAngle, params.gravity)
  const fitX = Math.max(range, 5)
  const fitY = Math.max(height, 3)
  return Math.min(VIEW_W / fitX, VIEW_H / fitY) * 0.92
}

function ProjectileStepper({ engine }: { engine: ProjectileEngine }) {
  useFrame(() => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    if (status !== 'playing') return
    const steps = Math.max(1, Math.round(timeScale * 2))
    for (let i = 0; i < steps; i++) engine.step()
    useProjectileStore.getState().setPhysicsState({ ...engine.state, trajectory: [...engine.state.trajectory] })
    setElapsedTime(engine.state.time)
    tickFrame()
  })
  return null
}

function Ground() {
  return (
    <group>
      <mesh position={[0, ORIGIN_Y, -0.1]}>
        <planeGeometry args={[VIEW_W + 4, 0.5]} />
        <meshBasicMaterial color="#1e3a2f" />
      </mesh>
      <mesh position={[0, ORIGIN_Y - 3, -0.15]}>
        <planeGeometry args={[VIEW_W + 4, 6]} />
        <meshBasicMaterial color="#0a1410" />
      </mesh>
    </group>
  )
}

function toWorld(x: number, y: number, scale: number): [number, number, number] {
  return [ORIGIN_X + x * scale, ORIGIN_Y + y * scale, 0]
}

function Trajectory({ scale }: { scale: number }) {
  const points = useProjectileStore((s) => s.physicsState?.trajectory) ?? []
  if (points.length < 2) return null
  const pts = points.map((p) => new THREE.Vector3(...toWorld(p.x, p.y, scale)))
  return <Line points={pts} color="#f59e0b" lineWidth={2} />
}

function GhostTrajectory({ scale }: { scale: number }) {
  const params = useProjectileStore((s) => s.params)
  const pts = useMemo(() => {
    if (!params.airResistance) return []
    const a = (params.launchAngle * Math.PI) / 180
    const vx = params.launchSpeed * Math.cos(a)
    const vy = params.launchSpeed * Math.sin(a)
    const tEnd = (2 * vy) / params.gravity
    return Array.from({ length: 40 }, (_, i) => {
      const t = (i / 39) * tEnd
      return new THREE.Vector3(...toWorld(vx * t, vy * t - 0.5 * params.gravity * t * t, scale))
    })
  }, [params, scale])
  if (pts.length < 2) return null
  return <Line points={pts} color="#4b5563" lineWidth={1} dashed dashSize={0.3} gapSize={0.2} />
}

function Projectile({ scale }: { scale: number }) {
  const meshRef = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const st = useProjectileStore.getState().physicsState
    if (!meshRef.current || !st) return
    const [wx, wy] = toWorld(st.x, st.y, scale)
    meshRef.current.position.set(wx, wy, 0.2)
  })
  return (
    <mesh ref={meshRef} position={[ORIGIN_X, ORIGIN_Y, 0.2]}>
      <circleGeometry args={[0.28, 24]} />
      <meshBasicMaterial color="#fbbf24" />
    </mesh>
  )
}

function Vectors({ scale }: { scale: number }) {
  const showComponents = useUIStore((s) => s.mode) !== 'beginner'
  const velRef  = useRef<THREE.ArrowHelper>(null!)
  const vxRef   = useRef<THREE.ArrowHelper>(null!)
  const vyRef   = useRef<THREE.ArrowHelper>(null!)
  const accRef  = useRef<THREE.ArrowHelper>(null!)

  const vel = useMemo(() => new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x22d3ee, 0.3, 0.16), [])
  const vxA = useMemo(() => new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x34d399, 0.24, 0.12), [])
  const vyA = useMemo(() => new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0x34d399, 0.24, 0.12), [])
  const acc = useMemo(() => new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1, 0xef4444, 0.3, 0.16), [])

  useFrame(() => {
    const st = useProjectileStore.getState().physicsState
    if (!st) return
    const [wx, wy] = toWorld(st.x, st.y, scale)
    const origin = new THREE.Vector3(wx, wy, 0.3)
    const vScale = 0.12 * scale
    const speed = Math.hypot(st.vx, st.vy)

    velRef.current.position.copy(origin)
    velRef.current.setDirection(new THREE.Vector3(st.vx, st.vy, 0).normalize())
    velRef.current.setLength(Math.max(0.3, speed * vScale), 0.3, 0.16)
    velRef.current.visible = !st.hasLanded && speed > 0.1

    vxRef.current.position.copy(origin)
    vxRef.current.setDirection(new THREE.Vector3(Math.sign(st.vx) || 1, 0, 0))
    vxRef.current.setLength(Math.max(0.1, Math.abs(st.vx) * vScale), 0.24, 0.12)
    vxRef.current.visible = showComponents && !st.hasLanded

    vyRef.current.position.copy(origin)
    vyRef.current.setDirection(new THREE.Vector3(0, Math.sign(st.vy) || 1, 0))
    vyRef.current.setLength(Math.max(0.1, Math.abs(st.vy) * vScale), 0.24, 0.12)
    vyRef.current.visible = showComponents && !st.hasLanded

    accRef.current.position.copy(origin)
    accRef.current.setDirection(new THREE.Vector3(st.ax, st.ay, 0).normalize())
    accRef.current.setLength(Math.max(0.3, Math.hypot(st.ax, st.ay) * 0.06 * scale), 0.3, 0.16)
    accRef.current.visible = !st.hasLanded
  })

  return (
    <>
      <primitive ref={velRef} object={vel} />
      <primitive ref={vxRef} object={vxA} />
      <primitive ref={vyRef} object={vyA} />
      <primitive ref={accRef} object={acc} />
    </>
  )
}

function LandingMarkers({ scale }: { scale: number }) {
  const st = useProjectileStore((s) => s.physicsState)
  if (!st?.hasLanded) return null
  const rangePts  = [new THREE.Vector3(...toWorld(st.range, 0, scale)), new THREE.Vector3(...toWorld(st.range, 0.001, scale))]
  const apexPts   = [new THREE.Vector3(...toWorld(0, st.maxHeight, scale)), new THREE.Vector3(...toWorld(st.range, st.maxHeight, scale))]
  return (
    <>
      <Line points={apexPts} color="#8b5cf6" lineWidth={1} dashed dashSize={0.3} gapSize={0.2} />
      <mesh position={toWorld(st.range, 0, scale)}>
        <circleGeometry args={[0.18, 16]} />
        <meshBasicMaterial color="#8b5cf6" />
      </mesh>
      <Line points={rangePts} color="#8b5cf6" lineWidth={1} />
    </>
  )
}

export function ProjectileScene({ engine }: { engine: AnyEngine }) {
  const projEngine = engine as unknown as ProjectileEngine
  const scale = useWorldScale()

  return (
    <Canvas
      className="w-full h-full"
      orthographic
      camera={{ position: [0, 0, 10], zoom: 30, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true }}
    >
      <ProjectileStepper engine={projEngine} />
      <ambientLight intensity={0.9} />
      <Ground />
      <GhostTrajectory scale={scale} />
      <Trajectory scale={scale} />
      <LandingMarkers scale={scale} />
      <Projectile scale={scale} />
      <Vectors scale={scale} />
    </Canvas>
  )
}
