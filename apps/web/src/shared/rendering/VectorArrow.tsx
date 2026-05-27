// Platform infrastructure — not used by rotational dynamics, reserved for future simulations.
import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { VectorAnnotation } from '@/types/rendering'

interface VectorArrowProps {
  annotation: VectorAnnotation
}

// Renders a physics vector annotation as a 3D arrow.
// Uses ArrowHelper imperatively for clean direction/length updates.
export function VectorArrow({ annotation }: VectorArrowProps) {
  const { origin, direction, color, opacity = 1 } = annotation

  const dir3 = new THREE.Vector3(direction.x, direction.y, direction.z)
  const length = dir3.length()
  const normalizedDir = length > 0 ? dir3.clone().normalize() : new THREE.Vector3(0, 1, 0)

  const helperRef = useRef<THREE.ArrowHelper>(
    new THREE.ArrowHelper(normalizedDir, new THREE.Vector3(), length, color, length * 0.2, length * 0.1)
  )

  useEffect(() => {
    const helper = helperRef.current
    const lineMat = helper.line.material as THREE.LineBasicMaterial
    const coneMat = helper.cone.material as THREE.MeshBasicMaterial
    lineMat.transparent = true
    lineMat.opacity = opacity
    coneMat.transparent = true
    coneMat.opacity = opacity
  }, [opacity])

  useFrame(() => {
    const h = helperRef.current
    h.position.set(origin.x, origin.y, origin.z)
    if (length > 0.001) {
      h.setDirection(normalizedDir)
      h.setLength(length, length * 0.2, length * 0.1)
    }
  })

  if (length < 0.001) return null
  return <primitive object={helperRef.current} />
}

interface VectorOverlayProps {
  annotations: VectorAnnotation[]
  visible?: boolean
}

export function VectorOverlay({ annotations, visible = true }: VectorOverlayProps) {
  if (!visible) return null
  return (
    <>
      {annotations.map((ann) => (
        <VectorArrow key={ann.id} annotation={ann} />
      ))}
    </>
  )
}
