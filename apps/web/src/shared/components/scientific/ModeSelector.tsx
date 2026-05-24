import { cn } from '@/lib/cn'
import { useUIStore } from '@/stores/uiStore'
import type { SimulationMode } from '@/types'

const MODES: Array<{ id: SimulationMode; label: string; description: string }> = [
  { id: 'beginner',     label: 'Beginner',   description: 'Intuitive visuals, guided exploration' },
  { id: 'ap',          label: 'AP',          description: 'Equations, graphs, quantitative analysis' },
  { id: 'engineering', label: 'Engineering', description: 'Full controls, realistic systems, custom params' },
]

// Each mode gets its own color identity so switching feels intentional
const MODE_ACTIVE: Record<SimulationMode, string> = {
  beginner:    'bg-accent-green/10 text-accent-green border border-accent-green/25',
  ap:          'bg-accent-blue/10 text-accent-blue border border-accent-blue/25',
  engineering: 'bg-accent-violet/10 text-accent-violet border border-accent-violet/25',
}

export function ModeSelector() {
  const { mode, setMode } = useUIStore()

  return (
    <div className="flex items-center gap-1 rounded-xl bg-surface-1 border border-surface-4 p-1">
      {MODES.map((m) => (
        <button
          key={m.id}
          onClick={() => setMode(m.id)}
          title={m.description}
          className={cn(
            'px-3 py-1 rounded-lg text-xs font-semibold transition-all duration-200',
            mode === m.id
              ? MODE_ACTIVE[m.id]
              : 'text-text-muted hover:text-text-secondary hover:bg-surface-3/50 border border-transparent'
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
