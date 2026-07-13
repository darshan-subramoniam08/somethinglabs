import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useRotationalStore } from '../store/rotationalStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { useHighlightStore } from '@/stores/highlightStore'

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

    // Highlight pulse when tau or force is hovered or AI-highlighted
    const highlighted       = useEducationalStore.getState().highlightedQuantity
    const activeHighlights  = useHighlightStore.getState().activeHighlights
    const isHighlighted = highlighted === 'tau' || highlighted === 'tau_applied'
      || activeHighlights.includes('tau') || activeHighlights.includes('tau_applied')
    const baseColor = appliedForce >= 0 ? 0x3b82f6 : 0xef4444
    const glowColor = appliedForce >= 0 ? 0x60a5fa : 0xf87171

    const lineMat = arrow.line.material as THREE.LineBasicMaterial
    const coneMat = arrow.cone.material as THREE.MeshBasicMaterial
    lineMat.color.set(isHighlighted ? glowColor : baseColor)
    coneMat.color.set(isHighlighted ? glowColor : baseColor)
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

    // Highlight pulse when tau is hovered or AI-highlighted
    const highlighted      = useEducationalStore.getState().highlightedQuantity
    const activeHighlights = useHighlightStore.getState().activeHighlights
    const isHighlighted = highlighted === 'tau' || activeHighlights.includes('tau')

    const lineMat = arrow.line.material as THREE.LineBasicMaterial
    const coneMat = arrow.cone.material as THREE.MeshBasicMaterial
    const brightAmber = 0xfbbf24
    const baseAmber   = 0xf59e0b
    lineMat.color.set(isHighlighted ? brightAmber : baseAmber)
    coneMat.color.set(isHighlighted ? brightAmber : baseAmber)
  })

  return <primitive object={arrow} />
}
