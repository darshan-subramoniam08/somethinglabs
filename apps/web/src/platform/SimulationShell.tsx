import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Atom, ArrowLeft } from 'lucide-react'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'
import { SimulationRuntime } from '@/core/simulation/SimulationRuntime'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'

export function SimulationShell() {
  const { simulationId } = useParams<{ simulationId: string }>()
  const navigate = useNavigate()

  const plugin = simulationId && pluginRegistry.has(simulationId)
    ? pluginRegistry.get(simulationId)
    : null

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
