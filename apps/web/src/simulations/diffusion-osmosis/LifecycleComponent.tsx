import { useEffect, useRef } from 'react'
import { useDiffusionStore } from './store/diffusionStore'
import { useEducationalStore } from '@/stores/educationalStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { DiffusionEngine } from './engine/DiffusionEngine'

// Render-nothing component that runs diffusion-specific lifecycle hooks.
export function DiffusionLifecycle({ engine }: { engine: AnyEngine }) {
  const diffEngine = engine as unknown as DiffusionEngine
  const params     = useDiffusionStore((s) => s.params)
  const prevParamsRef = useRef(useDiffusionStore.getState().params)

  // Sync params to engine when they change
  useEffect(() => {
    diffEngine.updateParams(params)
  }, [params, diffEngine])

  // Register add/remove callbacks so ControlPanel can modify particles via the store
  useEffect(() => {
    const addFn    = (side: 'left' | 'right', type: 'solute' | 'solvent', count: number) =>
      diffEngine.addParticles(side, type, count)
    const removeFn = (side: 'left' | 'right', type: 'solute' | 'solvent', count: number) =>
      diffEngine.removeParticles(side, type, count)

    const store = useDiffusionStore.getState()
    store.setAddParticlesFn(addFn)
    store.setRemoveParticlesFn(removeFn)
    return () => {
      useDiffusionStore.getState().setAddParticlesFn(null)
      useDiffusionStore.getState().setRemoveParticlesFn(null)
    }
  }, [diffEngine])

  // Track user actions for misconception detection
  const { addAction } = useEducationalStore()
  useEffect(() => {
    const unsub = useDiffusionStore.subscribe((state) => {
      const prev = prevParamsRef.current
      const next = state.params

      if (next.temperature         !== prev.temperature)         addAction('change-temperature')
      if (next.solutePermeability  !== prev.solutePermeability)  addAction('change-permeability')
      if (next.solventPermeability !== prev.solventPermeability) addAction('change-permeability')
      if (next.enableCollisions    !== prev.enableCollisions)    addAction('toggle-collisions')
      if (next.particleCount       !== prev.particleCount)       addAction('change-particle-count')

      prevParamsRef.current = next
    })
    return unsub
  }, [addAction])

  return null
}
