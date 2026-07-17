import { useEffect, useRef } from 'react'
import { useGeneticsStore } from './store/geneticsStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { GeneticsEngine } from './engine/GeneticsEngine'

export function GeneticsLifecycle({ engine }: { engine: AnyEngine }) {
  const genEngine = engine as unknown as GeneticsEngine
  const params    = useGeneticsStore((s) => s.params)
  const prevCross = useRef(`${params.parent1}x${params.parent2}`)

  useEffect(() => {
    genEngine.updateParams(params)
    // Push the recomputed (deterministic Punnett) state so the UI updates while paused.
    useGeneticsStore.getState().setPhysicsState({
      punnett: genEngine.state.punnett,
      hw: { ...genEngine.state.hw, dots: [...genEngine.state.hw.dots], history: [...genEngine.state.hw.history] },
    })

    // Reset the student grid whenever the cross (and thus grid size) changes.
    const key = `${params.parent1}x${params.parent2}`
    if (key !== prevCross.current) {
      prevCross.current = key
      const rows = genEngine.state.punnett.gametes1.length
      const cols = genEngine.state.punnett.gametes2.length
      useGeneticsStore.getState().resetGrid(rows, cols)
    }
  }, [params, genEngine])

  return null
}
