import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Providers } from './Providers'
import { Homepage } from '@/platform/Homepage'
import { SimulationShell } from '@/platform/SimulationShell'
import { RotationalDynamicsPlugin } from '@/simulations/rotational-dynamics'
import { DiffusionOsmosisPlugin } from '@/simulations/diffusion-osmosis'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'

pluginRegistry.register(RotationalDynamicsPlugin)
pluginRegistry.register(DiffusionOsmosisPlugin)

function AppRoutes() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/sim/:simulationId" element={<SimulationShell />} />
      </Routes>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <Providers>
      <AppRoutes />
    </Providers>
  )
}
