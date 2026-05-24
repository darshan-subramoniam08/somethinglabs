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
  const groupRef = useRef<THREE.Group>(null)

  // Reactive subscriptions — these trigger re-renders when values change,
  // which is correct here since geometry must be rebuilt on param change.
  const geometryType = useRotationalStore((s) => s.params.geometry)
  const radius = useRotationalStore((s) => s.params.radius)

  const diskGeometry = useMemo(
    () => buildGeometry(geometryType, radius),
    [geometryType, radius]
  )

  // Imperatively update rotation every frame — bypasses React reconciler
  useFrame(() => {
    if (!groupRef.current) return
    const { theta } = useRotationalStore.getState().physicsState
    groupRef.current.rotation.y = theta
  })

  return (
    <group ref={groupRef}>
      {/* Main disk body */}
      <mesh geometry={diskGeometry} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1c3f7a"
          metalness={0.88}
          roughness={0.1}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Glowing indicator stripe — rotates with disk, blooms */}
      <mesh
        position={[radius * 0.5, DISK_THICKNESS / 2 + 0.002, 0]}
      >
        <boxGeometry args={[radius * 0.9, 0.004, 0.016]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.2}
          roughness={0.05}
          metalness={0.1}
        />
      </mesh>

      {/* Center hub — high-gloss bearing */}
      <mesh castShadow>
        <cylinderGeometry args={[0.065, 0.065, DISK_THICKNESS + 0.015, 32]} />
        <meshStandardMaterial
          color="#a8b4c8"
          metalness={0.98}
          roughness={0.04}
          envMapIntensity={2}
        />
      </mesh>

      {/* Subtle rim highlight */}
      <mesh>
        <torusGeometry args={[radius, 0.008, 8, 64]} />
        <meshStandardMaterial
          color="#4488cc"
          emissive="#2255aa"
          emissiveIntensity={0.3}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
    </group>
  )
}
