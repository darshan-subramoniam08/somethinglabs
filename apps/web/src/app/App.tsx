import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Providers } from './Providers'
import { Homepage } from '@/platform/Homepage'
import { SimulationShell } from '@/platform/SimulationShell'
import { ReviewSession } from '@/platform/ReviewSession'
import { FrqPractice } from '@/platform/FrqPractice'
import { QuestionPractice } from '@/platform/QuestionPractice'
import { ProgressDashboard } from '@/platform/ProgressDashboard'
import { ResearchHub } from '@/platform/ResearchHub'
import { DatasetDetail } from '@/platform/DatasetDetail'
import { RotationalDynamicsPlugin } from '@/simulations/rotational-dynamics'
import { DiffusionOsmosisPlugin } from '@/simulations/diffusion-osmosis'
import { PopulationDynamicsPlugin } from '@/simulations/population-dynamics'
import { EnzymeKineticsPlugin } from '@/simulations/enzyme-kinetics'
import { ProjectileMotionPlugin } from '@/simulations/projectile-motion'
import { PendulumPlugin } from '@/simulations/pendulum'
import { DynamicsPlugin } from '@/simulations/dynamics'
import { GeneticsPlugin } from '@/simulations/genetics'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'

pluginRegistry.register(RotationalDynamicsPlugin)
pluginRegistry.register(DiffusionOsmosisPlugin)
pluginRegistry.register(PopulationDynamicsPlugin)
pluginRegistry.register(EnzymeKineticsPlugin)
pluginRegistry.register(ProjectileMotionPlugin)
pluginRegistry.register(PendulumPlugin)
pluginRegistry.register(DynamicsPlugin)
pluginRegistry.register(GeneticsPlugin)

function AppRoutes() {
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/sim/:simulationId" element={<SimulationShell />} />
        <Route path="/review" element={<ReviewSession />} />
        <Route path="/practice" element={<QuestionPractice />} />
        <Route path="/frq" element={<FrqPractice />} />
        <Route path="/progress" element={<ProgressDashboard />} />
        <Route path="/research" element={<ResearchHub />} />
        <Route path="/research/:datasetId" element={<DatasetDetail />} />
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
