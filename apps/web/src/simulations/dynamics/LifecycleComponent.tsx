import { useEffect } from 'react'
import { useDynamicsStore } from './store/dynamicsStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { DynamicsEngine } from './engine/DynamicsEngine'

export function DynamicsLifecycle({ engine }: { engine: AnyEngine }) {
  const dynEngine = engine as unknown as DynamicsEngine
  const params    = useDynamicsStore((s) => s.params)

  useEffect(() => {
    dynEngine.updateParams(params)
    // Push the recomputed static state so the FBD updates even while paused.
    useDynamicsStore.getState().setPhysicsState({ ...dynEngine.state, forces: [...dynEngine.state.forces] })
  }, [params, dynEngine])

  return null
}
