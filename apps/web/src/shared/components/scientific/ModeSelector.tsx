import { cn } from '@/lib/cn'
import { useUIStore } from '@/stores/uiStore'
import type { SimulationMode } from '@/types'

const MODES: Array<{ id: SimulationMode; label: string; description: string }> = [
  { id: 'beginner',     label: 'Beginner',     description: 'Intuitive visuals, guided exploration' },
  { id: 'ap',          label: 'AP / Advanced', description: 'Equations, graphs, quantitative analysis' },
  { id: 'engineering', label: 'Engineering',   description: 'Full controls, realistic systems, custom params' },
]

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
            'px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
            mode === m.id
              ? 'bg-surface-3 text-text-primary shadow-sm'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-2'
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
