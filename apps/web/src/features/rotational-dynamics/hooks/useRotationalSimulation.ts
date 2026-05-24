import { useEffect, useRef } from 'react'
import { RotationalPhysicsEngine } from '../engine/RotationalPhysics'
import { useRotationalStore } from '../store/rotationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { INTEGRATORS } from '@/shared/simulation/Integrators'
import { DEFAULT_PARAMS, DEFAULT_STATE } from '../engine/RotationalTypes'

export function useRotationalSimulation() {
  const engineRef = useRef<RotationalPhysicsEngine | null>(null)

  if (!engineRef.current) {
    engineRef.current = new RotationalPhysicsEngine(DEFAULT_PARAMS)
  }

  const params = useRotationalStore((s) => s.params)
  const integrator = useSettingsStore((s) => s.integrator)
  const { reset: resetStore } = useSimulationStore()
  const { resetPhysics } = useRotationalStore()

  useEffect(() => {
    engineRef.current?.updateParams(params)
  }, [params])

  useEffect(() => {
    engineRef.current?.setIntegrator(INTEGRATORS[integrator])
  }, [integrator])

  const resetEngine = () => {
    if (!engineRef.current) return
    const { params: currentParams } = useRotationalStore.getState()
    // Reset physics state and clear all recorded history
    engineRef.current.reset(DEFAULT_STATE)
    engineRef.current.updateParams(currentParams)
    engineRef.current.setIntegrator(INTEGRATORS[useSettingsStore.getState().integrator])
    resetPhysics()
    resetStore()
  }

  // Export CSV from the engine's recorder
  const exportCSV = () => {
    if (!engineRef.current) return
    const csv = engineRef.current.recorder.exportCSV()
    if (!csv) return
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rotational-dynamics-${Date.now()}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return { engineRef, resetEngine, exportCSV }
}
