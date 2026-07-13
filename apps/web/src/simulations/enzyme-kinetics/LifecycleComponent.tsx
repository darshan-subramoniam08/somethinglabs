import { useEffect } from 'react'
import { useEnzymeStore } from './store/enzymeStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { EnzymeEngine } from './engine/EnzymeEngine'

export function EnzymeLifecycle({ engine }: { engine: AnyEngine }) {
  const enzEngine = engine as unknown as EnzymeEngine
  const params    = useEnzymeStore((s) => s.params)

  useEffect(() => {
    enzEngine.updateParams(params)
  }, [params, enzEngine])

  return null
}
