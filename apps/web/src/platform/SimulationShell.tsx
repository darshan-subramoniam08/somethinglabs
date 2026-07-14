import { useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Atom, ArrowLeft } from 'lucide-react'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'
import { SimulationRuntime } from '@/core/simulation/SimulationRuntime'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { datasetById } from '@/content/research'
import { useResearchOverlayStore } from '@/stores/researchOverlayStore'

export function SimulationShell() {
  const { simulationId } = useParams<{ simulationId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const plugin = simulationId && pluginRegistry.has(simulationId)
    ? pluginRegistry.get(simulationId)
    : null

  // "Replicate This Study": when a ?dataset= param targets this simulation, load
  // its suggested params into the sim's store and expose the dataset for overlay.
  const datasetId = searchParams.get('dataset')
  useEffect(() => {
    const setOverlay = useResearchOverlayStore.getState().setActiveDataset
    const ds = datasetId ? datasetById(datasetId) : undefined
    if (ds && plugin && ds.simulationId === plugin.id) {
      setOverlay(ds)
      if (ds.suggestedParams) plugin.applyParams?.(ds.suggestedParams)
    } else {
      setOverlay(null)
    }
    return () => setOverlay(null)
  }, [datasetId, plugin])

  if (!plugin) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen bg-surface-0 flex items-center justify-center"
      >
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-surface-2 border border-surface-4 mx-auto">
            <Atom size={22} className="text-text-muted" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">Simulation not found</p>
            <p className="text-xs text-text-muted mt-1">
              {simulationId ? `"${simulationId}" is not a registered simulation.` : 'No simulation ID provided.'}
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2 rounded-lg hover:bg-accent-cyan/20 transition-all"
          >
            <ArrowLeft size={13} />
            Back to home
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      key={simulationId}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="h-screen"
    >
      <ErrorBoundary onReset={() => navigate('/')}>
        <SimulationRuntime plugin={plugin} onBack={() => navigate('/')} />
      </ErrorBoundary>
    </motion.div>
  )
}
