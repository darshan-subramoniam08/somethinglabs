import { Atom, ChevronLeft } from 'lucide-react'
import { ModeSelector } from '../scientific/ModeSelector'
import type { ReactNode } from 'react'

interface TopBarProps {
  simulationName?: string
  playbackControls?: ReactNode
  onBack?: () => void
}

export function TopBar({ simulationName, playbackControls, onBack }: TopBarProps) {
  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-5 border-b border-surface-4 bg-surface-1 z-10 shadow-panel">
      {/* Back button + Brand + simulation name */}
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="flex items-center justify-center w-7 h-7 rounded-lg border border-surface-4 text-text-muted hover:text-text-primary hover:border-surface-5/60 transition-all duration-150"
            aria-label="Back to home"
          >
            <ChevronLeft size={15} />
          </button>
        )}
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent-cyan/10 border border-accent-cyan/20">
          <Atom size={16} className="text-accent-cyan" strokeWidth={1.5} />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-xs font-bold text-text-primary tracking-tight">SomethingLabs</span>
          {simulationName && (
            <span className="text-2xs text-text-muted mt-0.5">{simulationName}</span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {playbackControls}
        <div className="h-5 w-px bg-surface-4" />
        <ModeSelector />
      </div>
    </header>
  )
}
