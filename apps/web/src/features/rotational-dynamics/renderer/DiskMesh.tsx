import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRotationalStore } from '../store/rotationalStore'

const DISK_THICKNESS = 0.08

function buildGeometry(geometryType: string, radius: number): THREE.BufferGeometry {
  switch (geometryType) {
    case 'ring':
      return new THREE.TorusGeometry(radius * 0.8, radius * 0.2, 16, 64)
    case 'rod':
      return new THREE.BoxGeometry(radius * 2, DISK_THICKNESS, radius * 0.14)
    default:
      return new THREE.CylinderGeometry(radius, radius, DISK_THICKNESS, 64)
  }
}

export function DiskMesh() {
  const groupRef       = useRef<THREE.Group>(null)
  const diskMatRef     = useRef<THREE.MeshStandardMaterial>(null!)
  const indicatorRef   = useRef<THREE.MeshStandardMaterial>(null!)
  const rimMatRef      = useRef<THREE.MeshStandardMaterial>(null!)

  const geometryType = useRotationalStore((s) => s.params.geometry)
  const radius       = useRotationalStore((s) => s.params.radius)

  const diskGeometry = useMemo(
    () => buildGeometry(geometryType, radius),
    [geometryType, radius]
  )

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const { theta } = useRotationalStore.getState().physicsState
    groupRef.current.rotation.y = theta

    const omega = Math.abs(useRotationalStore.getState().physicsState.omega)
    const t = Math.min(omega / 15, 1)

    // Subtle pulse at high speed
    const pulse = t > 0.6
      ? Math.sin(clock.elapsedTime * 10) * 0.04 * ((t - 0.6) / 0.4)
      : 0

    if (diskMatRef.current) {
      diskMatRef.current.emissiveIntensity = t * 0.14 + pulse
    }
    if (indicatorRef.current) {
      indicatorRef.current.emissiveIntensity = 0.9 + t * 2.4 + pulse * 2
    }
    if (rimMatRef.current) {
      rimMatRef.current.emissiveIntensity = 0.2 + t * 0.7
    }
  })

  return (
    <group ref={groupRef}>
      {/* Main disk body — emissive responds to angular velocity */}
      <mesh geometry={diskGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          ref={diskMatRef}
          color="#1c3f7a"
          emissive="#1463a8"
          emissiveIntensity={0}
          metalness={0.88}
          roughness={0.08}
          envMapIntensity={1.8}
        />
      </mesh>

      {/* Glowing indicator stripe */}
      <mesh position={[radius * 0.5, DISK_THICKNESS / 2 + 0.002, 0]}>
        <boxGeometry args={[radius * 0.9, 0.004, 0.018]} />
        <meshStandardMaterial
          ref={indicatorRef}
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={0.9}
          roughness={0.04}
          metalness={0.05}
        />
      </mesh>

      {/* Center hub — high-gloss bearing */}
      <mesh castShadow>
        <cylinderGeometry args={[0.065, 0.065, DISK_THICKNESS + 0.018, 32]} />
        <meshStandardMaterial
          color="#c8d8ec"
          metalness={0.98}
          roughness={0.03}
          envMapIntensity={2.5}
        />
      </mesh>

      {/* Rim highlight — emissive intensity responds to speed */}
      <mesh>
        <torusGeometry args={[radius, 0.009, 8, 64]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color="#4488cc"
          emissive="#2a5aaa"
          emissiveIntensity={0.2}
          metalness={0.9}
          roughness={0.08}
        />
      </mesh>
    </group>
  )
}
