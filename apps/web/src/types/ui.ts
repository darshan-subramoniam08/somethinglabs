// UI-layer types

export type PanelId =
  | 'controls'
  | 'equations'
  | 'graphs'
  | 'vectors'
  | 'measurements'
  | 'ai-assistant'

export interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  message: string
  dismissAfter?: number  // ms, undefined = persistent
}

// A single graph series configuration
export interface GraphSeries {
  channelKey: string
  label: string
  color: string
  visible: boolean
  yAxisId?: string
}

export interface GraphConfig {
  id: string
  title: string
  series: GraphSeries[]
  xLabel: string
  xUnit: string
  windowSeconds: number  // live rolling window width
}
