// Shared Recharts config — all graphs in the platform share this vocabulary.

export const CHART_COLORS = {
  torque:      '#f59e0b',
  angularVel:  '#22d3ee',
  angularAcc:  '#ef4444',
  energy:      '#10b981',
  momentum:    '#8b5cf6',
  force:       '#3b82f6',
  grid:        '#1e2d3d',
  axis:        '#2d3748',
  text:        '#636e7b',
} as const

export const AXIS_PROPS = {
  stroke: CHART_COLORS.axis,
  tick: { fill: CHART_COLORS.text, fontSize: 9, fontFamily: 'JetBrains Mono, monospace' },
  tickLine: false,
  axisLine: { stroke: CHART_COLORS.axis, strokeOpacity: 0.6 },
}

export const GRID_PROPS = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: '4 4',
  strokeOpacity: 0.8,
}

export const TOOLTIP_STYLE = {
  backgroundColor: '#0d1117',
  border: '1px solid #2d3748',
  borderRadius: '10px',
  color: '#f0f6fc',
  fontSize: 11,
  fontFamily: 'JetBrains Mono, monospace',
  boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
  padding: '8px 12px',
}
