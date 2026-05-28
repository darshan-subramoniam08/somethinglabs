import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useDiffusionStore } from '../store/diffusionStore'
import type { DiffusionEngine } from '../engine/DiffusionEngine'


interface DiffusionStepperProps {
  engine: DiffusionEngine
}

export function DiffusionStepper({ engine }: DiffusionStepperProps) {
  const frameCounter = useRef(0)

  useFrame(() => {
    const { status, setElapsedTime, tickFrame } = useSimulationStore.getState()
    const { timeScale } = useSettingsStore.getState()
    const { setPhysicsState } = useDiffusionStore.getState()

    if (status !== 'playing') return

    // Run multiple sub-steps per frame to keep physics stable at reasonable speed
    const steps = Math.max(1, Math.round(timeScale * 2))
    for (let i = 0; i < steps; i++) {
      engine.step()
    }

    setPhysicsState({ ...engine.state, particles: [...engine.state.particles] })
    setElapsedTime(engine.state.time)

    frameCounter.current++
    tickFrame()
  })

  return null
}
