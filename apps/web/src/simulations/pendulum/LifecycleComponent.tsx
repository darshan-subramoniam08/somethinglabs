import { useEffect } from 'react'
import { usePendulumStore } from './store/pendulumStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { PendulumEngine } from './engine/PendulumEngine'

export function PendulumLifecycle({ engine }: { engine: AnyEngine }) {
  const pendEngine = engine as unknown as PendulumEngine
  const params     = usePendulumStore((s) => s.params)

  useEffect(() => {
    pendEngine.updateParams(params)
  }, [params, pendEngine])

  return null
}
