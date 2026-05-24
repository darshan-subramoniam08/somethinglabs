// Shared Recharts config — colors, axis styles, tooltip styles.
// All graphs in the platform share this vocabulary for consistency.

export const CHART_COLORS = {
  torque:      '#f59e0b',
  angularVel:  '#22d3ee',
  angularAcc:  '#ef4444',
  energy:      '#10b981',
  momentum:    '#8b5cf6',
  force:       '#3b82f6',
  grid:        '#21262d',
  axis:        '#30363d',
  text:        '#8b949e',
} as const

export const RECHARTS_BASE_STYLE = {
  backgroundColor: 'transparent',
  fontFamily: 'JetBrains Mono, monospace',
  fontSize: 11,
}

export const AXIS_PROPS = {
  stroke: CHART_COLORS.axis,
  tick: { fill: CHART_COLORS.text, fontSize: 10 },
  tickLine: false,
  axisLine: { stroke: CHART_COLORS.axis },
}

export const GRID_PROPS = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: '3 3',
}

export const TOOLTIP_STYLE = {
  backgroundColor: '#0d1117',
  border: '1px solid #30363d',
  borderRadius: '8px',
  color: '#e6edf3',
  fontSize: 11,
  fontFamily: 'JetBrains Mono, monospace',
}
