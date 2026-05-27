import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRotationalStore } from '../store/rotationalStore'
import { useEducationalStore } from '@/stores/educationalStore'

const ARC_SEGMENTS = 32
const ARC_Y        = 0.18   // just above the disk surface
const ARC_SPAN     = Math.PI * 0.7   // ~126° arc

function buildArcPoints(radius: number, startAngle: number, span: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= ARC_SEGMENTS; i++) {
    const t = i / ARC_SEGMENTS
    const a = startAngle + span * t
    pts.push(new THREE.Vector3(radius * Math.cos(a), ARC_Y, radius * Math.sin(a)))
  }
  return pts
}

// Angular acceleration arc: curved arrow in XZ plane showing α direction + magnitude.
// Uses THREE.Line directly (primitive) to avoid JSX <line> being mistaken for SVG.
export function AngularAccelerationArc() {
  const geoRef  = useRef(new THREE.BufferGeometry())
  const matRef  = useRef(
    new THREE.LineBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.75, depthWrite: false })
  )
  const lineObj = useRef(new THREE.Line(geoRef.current, matRef.current))

  const coneRef = useRef<THREE.Mesh>(null!)
  const coneMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.75 }),
    []
  )
  const coneGeo = useMemo(() => new THREE.ConeGeometry(0.028, 0.072, 8), [])

  useFrame(() => {
    const { derived, showAngularAccArc } = useRotationalStore.getState()

    if (!showAngularAccArc || !derived || Math.abs(derived.angularAcceleration) < 0.01) {
      lineObj.current.visible = false
      if (coneRef.current) coneRef.current.visible = false
      return
    }

    const alpha = derived.angularAcceleration
    lineObj.current.visible = true
    if (coneRef.current) coneRef.current.visible = true

    const t = Math.min(Math.abs(alpha) / 15, 1)
    const isHighlighted = useEducationalStore.getState().highlightedQuantity === 'alpha'
    const baseOpacity = 0.4 + t * 0.5
    matRef.current.opacity = isHighlighted ? Math.min(baseOpacity * 1.6, 1) : baseOpacity
    coneMat.opacity        = isHighlighted ? Math.min(baseOpacity * 1.6, 1) : baseOpacity

    const arcRadius  = 0.45 + t * 0.25
    const sign       = Math.sign(alpha)
    const startAngle = sign > 0 ? -Math.PI * 0.1 : Math.PI * 1.1
    const span       = sign > 0 ? ARC_SPAN : -ARC_SPAN

    geoRef.current.setFromPoints(buildArcPoints(arcRadius, startAngle, span))

    if (coneRef.current) {
      const endAngle = startAngle + span
      coneRef.current.position.set(
        arcRadius * Math.cos(endAngle),
        ARC_Y,
        arcRadius * Math.sin(endAngle)
      )
      const tanX = -Math.sin(endAngle) * sign
      const tanZ =  Math.cos(endAngle) * sign
      const tangent    = new THREE.Vector3(tanX, 0, tanZ).normalize()
      const defaultAxis = new THREE.Vector3(0, 1, 0)
      const rotAxis    = new THREE.Vector3().crossVectors(defaultAxis, tangent).normalize()
      const dotVal     = Math.max(-1, Math.min(1, defaultAxis.dot(tangent)))
      coneRef.current.quaternion.setFromAxisAngle(rotAxis, Math.acos(dotVal))
    }
  })

  return (
    <>
      <primitive object={lineObj.current} />
      <mesh ref={coneRef} geometry={coneGeo} material={coneMat} />
    </>
  )
}

// Subtle velocity ring that pulses with angular speed
export function AngularVelocityRing() {
  const ringMat = useRef(
    new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0, side: THREE.DoubleSide })
  )
  const ringObj = useRef(
    new THREE.Mesh(new THREE.RingGeometry(0.42, 0.46, 64), ringMat.current)
  )

  useFrame(({ clock }) => {
    const { showVelocityRing, physicsState } = useRotationalStore.getState()
    if (!showVelocityRing) {
      ringMat.current.opacity = 0
      return
    }
    const t    = Math.min(Math.abs(physicsState.omega) / 12, 1)
    ringMat.current.opacity = 0.06 + t * 0.1 + Math.sin(clock.elapsedTime * 3) * 0.03 * t
  })

  // RingGeometry lies in XY plane by default; rotate to XZ
  ringObj.current.rotation.set(-Math.PI / 2, 0, 0)
  ringObj.current.position.set(0, ARC_Y - 0.05, 0)

  return <primitive object={ringObj.current} />
}
