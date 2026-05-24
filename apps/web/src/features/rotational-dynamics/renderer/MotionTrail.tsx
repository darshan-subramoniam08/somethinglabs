import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'

const TRAIL_MAX = 400

export function MotionTrail() {
  const geometryRef = useRef(new THREE.BufferGeometry())
  const materialRef = useRef(
    new THREE.LineBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.5 })
  )
  const pointsRef = useRef<THREE.Vector3[]>([])
  const lastRadiusRef = useRef<number>(useRotationalStore.getState().params.radius)
  const lastGeomRef = useRef<string>(useRotationalStore.getState().params.geometry)

  useFrame(() => {
    const status = useSimulationStore.getState().status
    const { theta } = useRotationalStore.getState().physicsState
    const { radius, geometry } = useRotationalStore.getState().params
    const showTrail = useRotationalStore.getState().showVelocityTrail

    // Clear trail when radius or geometry changes — old positions are invalid
    if (radius !== lastRadiusRef.current || geometry !== lastGeomRef.current) {
      pointsRef.current = []
      lastRadiusRef.current = radius
      lastGeomRef.current = geometry
    }

    // Clear when simulation is reset to idle
    if (status === 'idle' && pointsRef.current.length > 0) {
      pointsRef.current = []
    }

    if (!showTrail || status !== 'playing') {
      geometryRef.current.setFromPoints(
        pointsRef.current.length > 1 ? pointsRef.current : []
      )
      return
    }

    const trailRadius = geometry === 'ring' ? radius * 0.8 : radius
    const x = trailRadius * Math.cos(theta)
    const z = trailRadius * Math.sin(theta)
    pointsRef.current.push(new THREE.Vector3(x, 0.046, z))

    if (pointsRef.current.length > TRAIL_MAX) {
      pointsRef.current.shift()
    }

    if (pointsRef.current.length > 1) {
      geometryRef.current.setFromPoints(pointsRef.current)
    }
  })

  return (
    <line>
      <primitive object={geometryRef.current} />
      <primitive object={materialRef.current} />
    </line>
  )
}
