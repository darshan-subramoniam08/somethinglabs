import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { RotationalPhysicsEngine } from '../engine/RotationalPhysics'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'

const PHYSICS_DT    = 1 / 120
const MAX_FRAME_TIME = 0.05
// Update Recharts channels every N render frames to avoid thrashing
const CHANNEL_UPDATE_INTERVAL = 4

interface SimulationStepperProps {
  engine: RotationalPhysicsEngine
}

export function SimulationStepper({ engine }: SimulationStepperProps) {
  const accumulator  = useRef(0)
  const frameCounter = useRef(0)

  useFrame((_, delta) => {
    const { status, setElapsedTime, updateChannels, tickFrame } = useSimulationStore.getState()
    const { setPhysicsState } = useRotationalStore.getState()
    const { timeScale } = useSettingsStore.getState()

    if (status !== 'playing') return

    const frameTime = Math.min(delta, MAX_FRAME_TIME) * timeScale
    accumulator.current += frameTime

    while (accumulator.current >= PHYSICS_DT) {
      engine.step(PHYSICS_DT)
      accumulator.current -= PHYSICS_DT
    }

    const state   = engine.getState()
    const derived = engine.getDerivedState()
    setPhysicsState({ ...state }, derived)
    setElapsedTime(engine.getTime())

    frameCounter.current++
    if (frameCounter.current % CHANNEL_UPDATE_INTERVAL === 0) {
      updateChannels(engine.recorder.getChannels())
    }

    tickFrame()
  })

  return null
}
