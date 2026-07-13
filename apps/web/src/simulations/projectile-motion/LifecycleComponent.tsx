import { useEffect } from 'react'
import { useProjectileStore } from './store/projectileStore'
import type { AnyEngine } from '@/core/simulation/SimulationPlugin'
import type { ProjectileEngine } from './engine/ProjectileEngine'

export function ProjectileLifecycle({ engine }: { engine: AnyEngine }) {
  const projEngine = engine as unknown as ProjectileEngine
  const params     = useProjectileStore((s) => s.params)

  useEffect(() => {
    projEngine.updateParams(params)
  }, [params, projEngine])

  return null
}
