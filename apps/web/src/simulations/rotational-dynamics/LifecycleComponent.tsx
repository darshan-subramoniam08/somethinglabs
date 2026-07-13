import { useEffect, useRef } from 'react'
import { useRotationalStore } from './store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { useUIStore } from '@/stores/uiStore'
import { useAI } from '@/shared/ai/AIContext'
import { INTEGRATORS } from '@/shared/simulation/Integrators'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { RotationalPhysicsEngine } from './engine/RotationalPhysics'
import type { SimulationContext } from '@/types/ai'

// Render-nothing component that runs all rotational-dynamics lifecycle hooks.
// Mounted by SimulationRuntime inside the lab layout.
export function RotationalLifecycle({ engine }: { engine: AnyEngine }) {
  const rotEngine = engine as RotationalPhysicsEngine

  const params     = useRotationalStore((s) => s.params)
  const integrator = useSettingsStore((s) => s.integrator)

  useEffect(() => {
    rotEngine.updateParams(params)
  }, [params, rotEngine])

  useEffect(() => {
    rotEngine.setIntegrator(INTEGRATORS[integrator])
  }, [integrator, rotEngine])

  // Misconception detection — polls every 8 s while simulation is running
  const ai = useAI()
  useEffect(() => {
    const interval = setInterval(async () => {
      if (useSimulationStore.getState().status !== 'playing') return
      const { recentActions, setActiveMisconception, activeMisconception } =
        useEducationalStore.getState()
      if (activeMisconception) return

      const context: SimulationContext = {
        simulationId: 'rotational-dynamics',
        snapshot:     null,
        params:       useRotationalStore.getState().params as unknown as SimulationContext['params'],
        recentActions,
        mode:         useUIStore.getState().mode,
        isRunning:    true,
      }

      try {
        const m = await ai.detectMisconception(recentActions, context)
        if (m) setActiveMisconception(m)
      } catch {
        // non-critical
      }
    }, 8000)

    return () => clearInterval(interval)
  }, [ai])

  // Action tracking — records which parameters the user changed
  const { addAction } = useEducationalStore()
  const prevParamsRef = useRef(useRotationalStore.getState().params)

  useEffect(() => {
    const unsub = useRotationalStore.subscribe((state) => {
      const prev = prevParamsRef.current
      const next = state.params

      if (next.appliedForce       !== prev.appliedForce)       addAction('change-force')
      if (next.forceRadius        !== prev.forceRadius)        addAction('change-forceRadius')
      if (next.radius             !== prev.radius)             addAction('change-radius')
      if (next.mass               !== prev.mass)               addAction('change-mass')
      if (next.geometry           !== prev.geometry)           addAction(`change-geometry-${next.geometry}`)
      if (next.frictionCoefficient !== prev.frictionCoefficient) addAction('change-friction')

      prevParamsRef.current = next
    })
    return unsub
  }, [addAction])

  return null
}
