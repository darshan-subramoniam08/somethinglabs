import { ModeSelector } from '../scientific/ModeSelector'
import type { ReactNode } from 'react'

interface TopBarProps {
  simulationName?: string
  playbackControls?: ReactNode
}

export function TopBar({ simulationName, playbackControls }: TopBarProps) {
  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-5 border-b border-surface-4 bg-surface-1/80 backdrop-blur-sm z-10">
      <div className="flex items-center gap-3">
        <div className="flex flex-col leading-none">
          <span className="text-xs font-bold text-text-primary tracking-tight">SomethingLabs</span>
          {simulationName && (
            <span className="text-2xs text-text-muted">{simulationName}</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {playbackControls}
        <div className="h-5 w-px bg-surface-4" />
        <ModeSelector />
      </div>
    </header>
  )
}
