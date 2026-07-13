import { useEffect } from 'react'
import { usePopulationStore } from './store/populationStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { PopulationEngine } from './engine/PopulationEngine'

// Render-nothing component that syncs store params into the engine.
export function PopulationLifecycle({ engine }: { engine: AnyEngine }) {
  const popEngine = engine as unknown as PopulationEngine
  const params    = usePopulationStore((s) => s.params)

  useEffect(() => {
    popEngine.updateParams(params)
  }, [params, popEngine])

  return null
}
