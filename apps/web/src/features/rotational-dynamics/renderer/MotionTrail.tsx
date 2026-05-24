import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'

const TRAIL_MAX = 500

// Three geometry/material pairs create a fade effect:
// head (newest 35%) → bright; mid (next 35%) → medium; tail (oldest 30%) → dim
function makeLineMaterial(opacity: number) {
  return new THREE.LineBasicMaterial({
    color: '#22d3ee',
    transparent: true,
    opacity,
    depthWrite: false,
  })
}

export function MotionTrail() {
  const geoHead = useRef(new THREE.BufferGeometry())
  const geoMid  = useRef(new THREE.BufferGeometry())
  const geoTail = useRef(new THREE.BufferGeometry())

  const matHead = useRef(makeLineMaterial(0.88))
  const matMid  = useRef(makeLineMaterial(0.45))
  const matTail = useRef(makeLineMaterial(0.14))

  const pointsRef    = useRef<THREE.Vector3[]>([])
  const lastRadiusRef = useRef<number>(useRotationalStore.getState().params.radius)
  const lastGeomRef   = useRef<string>(useRotationalStore.getState().params.geometry)

  const empty = new THREE.BufferAttribute(new Float32Array(0), 3)

  useFrame(() => {
    const status    = useSimulationStore.getState().status
    const { theta } = useRotationalStore.getState().physicsState
    const { radius, geometry } = useRotationalStore.getState().params
    const omega     = Math.abs(useRotationalStore.getState().physicsState.omega)
    const showTrail = useRotationalStore.getState().showVelocityTrail

    // Clear when params change — stale positions
    if (radius !== lastRadiusRef.current || geometry !== lastGeomRef.current) {
      pointsRef.current = []
      lastRadiusRef.current = radius
      lastGeomRef.current   = geometry
    }

    // Clear on reset
    if (status === 'idle' && pointsRef.current.length > 0) {
      pointsRef.current = []
      geoHead.current.setAttribute('position', empty)
      geoMid.current.setAttribute('position', empty)
      geoTail.current.setAttribute('position', empty)
    }

    if (!showTrail || status !== 'playing') {
      if (pointsRef.current.length === 0) {
        geoHead.current.setAttribute('position', empty)
        geoMid.current.setAttribute('position', empty)
        geoTail.current.setAttribute('position', empty)
      }
      return
    }

    // Append new point
    const trailRadius = geometry === 'ring' ? radius * 0.8 : radius
    pointsRef.current.push(
      new THREE.Vector3(
        trailRadius * Math.cos(theta),
        0.046,
        trailRadius * Math.sin(theta)
      )
    )
    if (pointsRef.current.length > TRAIL_MAX) pointsRef.current.shift()

    const n = pointsRef.current.length
    if (n < 2) return

    // Split into 3 segments
    const headStart = Math.floor(n * 0.65)
    const midStart  = Math.floor(n * 0.30)

    const headPts = pointsRef.current.slice(headStart)
    const midPts  = pointsRef.current.slice(midStart, headStart + 1)
    const tailPts = pointsRef.current.slice(0, midStart + 1)

    if (headPts.length > 1) geoHead.current.setFromPoints(headPts)
    if (midPts.length > 1)  geoMid.current.setFromPoints(midPts)
    if (tailPts.length > 1) geoTail.current.setFromPoints(tailPts)

    // Speed-responsive color: slow = deep cyan, fast = near-white cyan
    const t = Math.min(omega / 15, 1)
    const r = 0.13 + t * 0.75
    const g = 0.83 + t * 0.17
    const b = 0.93 + t * 0.07
    matHead.current.color.setRGB(r, g, b)
    matMid.current.color.setRGB(r * 0.7, g * 0.9, b)
    matTail.current.color.setRGB(0.06, 0.35, 0.55)
  })

  return (
    <>
      <line>
        <primitive object={geoTail.current} />
        <primitive object={matTail.current} />
      </line>
      <line>
        <primitive object={geoMid.current} />
        <primitive object={matMid.current} />
      </line>
      <line>
        <primitive object={geoHead.current} />
        <primitive object={matHead.current} />
      </line>
    </>
  )
}
