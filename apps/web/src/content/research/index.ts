import type { ResearchDataset } from '../types'
import { PHYSICS_DATASETS } from './physics-datasets'
import { BIOLOGY_DATASETS } from './biology-datasets'

export const ALL_DATASETS: ResearchDataset[] = [
  ...PHYSICS_DATASETS,
  ...BIOLOGY_DATASETS,
]

export function datasetById(id: string): ResearchDataset | undefined {
  return ALL_DATASETS.find((d) => d.id === id)
}

export function datasetsForDiscipline(discipline: string): ResearchDataset[] {
  return ALL_DATASETS.filter((d) => d.discipline === discipline)
}

export function datasetsForSimulation(simulationId: string): ResearchDataset[] {
  return ALL_DATASETS.filter((d) => d.simulationId === simulationId)
}

export type { ResearchDataset } from '../types'
