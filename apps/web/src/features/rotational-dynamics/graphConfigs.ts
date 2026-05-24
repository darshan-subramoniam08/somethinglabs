import { CHART_COLORS } from '@/shared/graphing/chartConfig'
import type { GraphConfig } from '@/types/ui'

export const ROTATIONAL_GRAPHS: GraphConfig[] = [
  {
    id: 'angular-velocity',
    title: 'Angular Velocity',
    xLabel: 'Time',
    xUnit: 's',
    windowSeconds: 10,
    series: [
      { channelKey: 'omega', label: 'ω', color: CHART_COLORS.angularVel, visible: true },
    ],
  },
  {
    id: 'torque',
    title: 'Net Torque',
    xLabel: 'Time',
    xUnit: 's',
    windowSeconds: 10,
    series: [
      { channelKey: 'torque', label: 'τ', color: CHART_COLORS.torque, visible: true },
    ],
  },
  {
    id: 'energy',
    title: 'Kinetic Energy',
    xLabel: 'Time',
    xUnit: 's',
    windowSeconds: 10,
    series: [
      { channelKey: 'kineticEnergy', label: 'KE', color: CHART_COLORS.energy, visible: true },
    ],
  },
]
