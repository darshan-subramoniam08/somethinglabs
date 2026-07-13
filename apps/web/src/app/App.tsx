import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Providers } from './Providers'
import { Homepage } from '@/platform/Homepage'
import { SimulationShell } from '@/platform/SimulationShell'
import { RotationalDynamicsPlugin } from '@/simulations/rotational-dynamics'
import { DiffusionOsmosisPlugin } from '@/simulations/diffusion-osmosis'
import { PopulationDynamicsPlugin } from '@/simulations/population-dynamics'
import { EnzymeKineticsPlugin } from '@/simulations/enzyme-kinetics'
import { ProjectileMotionPlugin } from '@/simulations/projectile-motion'
import { PendulumPlugin } from '@/simulations/pendulum'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'

pluginRegistry.register(RotationalDynamicsPlugin)
pluginRegistry.register(DiffusionOsmosisPlugin)
pluginRegistry.register(PopulationDynamicsPlugin)
pluginRegistry.register(EnzymeKineticsPlugin)
pluginRegistry.register(ProjectileMotionPlugin)
pluginRegistry.register(PendulumPlugin)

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
