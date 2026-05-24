import { cn } from '@/lib/cn'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  disabled?: boolean
  className?: string
}

export function Toggle({ checked, onChange, label, disabled, className }: ToggleProps) {
  return (
    <label
      className={cn(
        'flex items-center gap-3 cursor-pointer group',
        disabled && 'opacity-40 cursor-not-allowed',
        className
      )}
    >
      <button
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-9 h-5 rounded-full transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50',
          checked
            ? 'bg-accent-cyan shadow-[0_0_10px_rgba(34,211,238,0.3)]'
            : 'bg-surface-4 hover:bg-surface-5/60'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 h-4 w-4 rounded-full shadow-sm transition-all duration-200',
            checked
              ? 'translate-x-4 bg-surface-0'
              : 'bg-text-muted group-hover:bg-text-secondary'
          )}
        />
      </button>
      {label && (
        <span className={cn(
          'text-xs transition-colors duration-150',
          checked ? 'text-text-primary' : 'text-text-secondary'
        )}>
          {label}
        </span>
      )}
    </label>
  )
}
