import { useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { DiffusionStepper } from './DiffusionStepper'
import { ParticleSystem } from './ParticleSystem'
import { Membrane } from './Membrane'
import { ConcentrationHeatmap } from './ConcentrationHeatmap'
import { useDiffusionStore } from '../store/diffusionStore'
import type { DiffusionEngine } from '../engine/DiffusionEngine'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import { CHAMBER_WIDTH, CHAMBER_HEIGHT } from '../engine/DiffusionTypes'

const CX = CHAMBER_WIDTH / 2

// Chamber walls and background
function ChamberFrame() {
  const halfW = CHAMBER_WIDTH  / 2
  const halfH = CHAMBER_HEIGHT / 2

  return (
    <group>
      {/* Background fill */}
      <mesh position={[0, 0, -0.2]}>
        <planeGeometry args={[CHAMBER_WIDTH + 0.5, CHAMBER_HEIGHT + 0.5]} />
        <meshBasicMaterial color="#060d18" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Chamber outline — emissive border segments */}
      {[
        // top
        { pos: [0, halfH, 0],       rot: [0, 0, 0],           size: [CHAMBER_WIDTH, 0.08] },
        // bottom
        { pos: [0, -halfH, 0],      rot: [0, 0, 0],           size: [CHAMBER_WIDTH, 0.08] },
        // left
        { pos: [-halfW, 0, 0],      rot: [0, 0, Math.PI / 2], size: [CHAMBER_HEIGHT, 0.08] },
        // right
        { pos: [halfW, 0, 0],       rot: [0, 0, Math.PI / 2], size: [CHAMBER_HEIGHT, 0.08] },
      ].map((wall, i) => (
        <mesh key={i} position={wall.pos as [number, number, number]} rotation={wall.rot as [number, number, number]}>
          <planeGeometry args={wall.size as [number, number]} />
          <meshBasicMaterial color="#1e3a5f" transparent opacity={0.9} />
        </mesh>
      ))}

      {/* Left-side subtle tint (solute side) */}
      <mesh position={[-CX / 2, 0, -0.1]}>
        <planeGeometry args={[CHAMBER_WIDTH / 2 - 0.05, CHAMBER_HEIGHT - 0.1]} />
        <meshBasicMaterial color="#f59e0b" transparent opacity={0.025} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Right-side subtle tint (solvent side) */}
      <mesh position={[CX / 2, 0, -0.1]}>
        <planeGeometry args={[CHAMBER_WIDTH / 2 - 0.05, CHAMBER_HEIGHT - 0.1]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.015} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  )
}

// Ambient glow light that brightens at equilibrium
function EquilibriumGlow() {
  const lightRef = useRef<THREE.PointLight>(null!)

  useFrame(() => {
    if (!lightRef.current) return
    const { physicsState } = useDiffusionStore.getState()
    if (physicsState?.equilibriumReached) {
      lightRef.current.intensity = 0.4 + Math.sin(Date.now() * 0.002) * 0.15
      lightRef.current.color.set('#8b5cf6')
    } else {
      lightRef.current.intensity = 0.1
    }
  })

  return <pointLight ref={lightRef} position={[0, 0, 3]} intensity={0.1} color="#8b5cf6" />
}

interface DiffusionSceneProps {
  engine: DiffusionEngine
}

function SceneInner({ engine }: DiffusionSceneProps) {
  const engineRef = useRef(engine)
  engineRef.current = engine

  return (
    <>
      <DiffusionStepper engine={engine} />

      <ambientLight intensity={0.15} color="#1a2b3c" />
      <pointLight position={[-8, 6, 4]} intensity={0.4} color="#f59e0b" />
      <pointLight position={[8, 6, 4]}  intensity={0.3} color="#22d3ee" />
      <EquilibriumGlow />

      <ChamberFrame />
      <ConcentrationHeatmap engineRef={engineRef} />
      <Membrane />
      <ParticleSystem />

      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={8}
        maxDistance={30}
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, 0]}
      />
    </>
  )
}

export function DiffusionScene({ engine }: { engine: AnyEngine }) {
  const diffEngine = engine as unknown as DiffusionEngine

  return (
    <Canvas
      className="w-full h-full"
      camera={{
        position: [0, 0, 18],
        fov: 42,
        near: 0.1,
        far: 200,
      }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
    >
      <SceneInner engine={diffEngine} />
    </Canvas>
  )
}
