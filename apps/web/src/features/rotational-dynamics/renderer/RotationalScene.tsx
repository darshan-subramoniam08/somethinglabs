import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'
import { SceneCanvas, SceneLights, CameraController, SceneGrid } from '@/shared/rendering'
import type { RotationalPhysicsEngine } from '../engine/RotationalPhysics'
import { SimulationStepper } from './SimulationStepper'
import { DiskMesh } from './DiskMesh'
import { MotionTrail } from './MotionTrail'
import { ForceArrow, TorqueArrow } from './PhysicsArrows'
import { AngularAccelerationArc, AngularVelocityRing } from './ConceptualOverlays'
import { useRotationalStore } from '../store/rotationalStore'

interface RotationalSceneProps {
  engine: RotationalPhysicsEngine
}

function Axle() {
  return (
    <mesh castShadow>
      <cylinderGeometry args={[0.022, 0.022, 3, 16]} />
      <meshStandardMaterial color="#9ca3af" metalness={0.96} roughness={0.04} />
    </mesh>
  )
}

function Platform() {
  return (
    <group position={[0, -1.55, 0]}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[0.38, 0.42, 0.1, 48]} />
        <meshStandardMaterial color="#111827" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.038, 0.038, 1.5, 16]} />
        <meshStandardMaterial color="#1f2937" metalness={0.92} roughness={0.08} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.055, 0.1, 24]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.96} roughness={0.04} />
      </mesh>
    </group>
  )
}

function FloorShadowCatcher() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]} receiveShadow>
      <planeGeometry args={[30, 30]} />
      <shadowMaterial opacity={0.35} />
    </mesh>
  )
}

// Dynamic hub glow: starts dim at rest, intensifies with angular velocity.
// Replaces the static pointLight that was in SceneLights.
function DynamicHubGlow() {
  const lightRef = useRef<THREE.PointLight>(null!)

  useFrame(() => {
    if (!lightRef.current) return
    const omega = Math.abs(useRotationalStore.getState().physicsState.omega)
    const t = Math.min(omega / 15, 1)

    lightRef.current.intensity = 0.35 + t * 2.2
    // Shift hue from pure cyan toward slightly warmer/brighter at high speed
    lightRef.current.color.setHSL(0.52 - t * 0.03, 0.95, 0.5 + t * 0.12)
  })

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0.12, 0]}
      intensity={0.35}
      color="#22d3ee"
      distance={3.5}
      decay={2}
    />
  )
}

export function RotationalScene({ engine }: RotationalSceneProps) {
  return (
    <SceneCanvas
      className="w-full h-full"
      dpr={[1, 1.5]}
      toneMapping={THREE.ACESFilmicToneMapping}
      toneMappingExposure={1.1}
    >
      <SimulationStepper engine={engine} />

      <SceneLights />
      <DynamicHubGlow />
      <CameraController />
      <SceneGrid />
      <FloorShadowCatcher />

      <Environment preset="night" environmentIntensity={0.3} />
      <fog attach="fog" args={['#080b12', 18, 55]} />

      <group>
        <Platform />
        <Axle />
        <DiskMesh />
        <MotionTrail />
        <ForceArrow />
        <TorqueArrow />
        <AngularAccelerationArc />
        <AngularVelocityRing />
      </group>
    </SceneCanvas>
  )
}
