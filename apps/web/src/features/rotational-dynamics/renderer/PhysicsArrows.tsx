import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRotationalStore } from '../store/rotationalStore'

const FORCE_SCALE  = 0.12  // N → world units
const TORQUE_SCALE = 0.18  // N·m → world units
const DISK_Y       = 0.044

export function ForceArrow() {
  const arrow = useRef(
    new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, -1),
      new THREE.Vector3(0, DISK_Y, 0),
      0.5,
      0x3b82f6,
      0.16,
      0.08
    )
  ).current

  useFrame(() => {
    const { showForceArrow, params, physicsState } = useRotationalStore.getState()
    arrow.visible = showForceArrow

    if (!showForceArrow) return

    const { theta } = physicsState
    const { appliedForce, forceRadius, radius } = params

    // Clamp force application point to the actual disk radius
    const clampedR = Math.min(forceRadius, radius)

    const ox = clampedR * Math.cos(theta)
    const oz = clampedR * Math.sin(theta)
    arrow.position.set(ox, DISK_Y, oz)

    const forceMag = Math.abs(appliedForce)
    if (forceMag < 0.01) { arrow.visible = false; return }

    const sign = Math.sign(appliedForce)
    arrow.setDirection(new THREE.Vector3(-Math.sin(theta) * sign, 0, Math.cos(theta) * sign))
    const len = forceMag * FORCE_SCALE
    arrow.setLength(Math.max(len, 0.05), len * 0.28, len * 0.14)

    const mat = arrow.line.material as THREE.LineBasicMaterial
    mat.color.set(appliedForce >= 0 ? 0x3b82f6 : 0xef4444)
    ;(arrow.cone.material as THREE.MeshBasicMaterial).color.set(
      appliedForce >= 0 ? 0x3b82f6 : 0xef4444
    )
  })

  return <primitive object={arrow} />
}

export function TorqueArrow() {
  const arrow = useRef(
    new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      0.5,
      0xf59e0b,
      0.22,
      0.11
    )
  ).current

  useFrame(() => {
    const { showTorqueArrow, derived } = useRotationalStore.getState()
    arrow.visible = showTorqueArrow && !!derived

    if (!showTorqueArrow || !derived) return

    const { netTorque } = derived
    if (Math.abs(netTorque) < 0.01) { arrow.visible = false; return }

    const sign = Math.sign(netTorque)
    arrow.setDirection(new THREE.Vector3(0, sign, 0))
    const len = Math.abs(netTorque) * TORQUE_SCALE
    arrow.setLength(Math.max(len, 0.08), len * 0.3, len * 0.15)
  })

  return <primitive object={arrow} />
}
