import { useUIStore } from '@/stores/uiStore'
import type { SimulationMode } from '@/types'
import type { ReactNode } from 'react'

const MODE_RANK: Record<SimulationMode, number> = {
  beginner:    0,
  ap:          1,
  engineering: 2,
}

interface ModeGateProps {
  from: SimulationMode
  children: ReactNode
  // Optional: render a placeholder in lower modes instead of nothing
  fallback?: ReactNode
}

// Renders children only when the active mode is >= the required mode.
// This is the single mechanism for layered complexity — no conditional
// logic scattered across components.
export function ModeGate({ from, children, fallback = null }: ModeGateProps) {
  const mode = useUIStore((s) => s.mode)
  return MODE_RANK[mode] >= MODE_RANK[from] ? <>{children}</> : <>{fallback}</>
}
