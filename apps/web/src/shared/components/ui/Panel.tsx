import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

type PanelVariant = 'default' | 'elevated' | 'inset'

interface PanelProps {
  title?: string
  children: ReactNode
  className?: string
  headerActions?: ReactNode
  collapsible?: boolean
  defaultOpen?: boolean
  variant?: PanelVariant
}

const variantClasses: Record<PanelVariant, string> = {
  default:  'bg-surface-2 border border-surface-4 shadow-panel',
  elevated: 'bg-surface-2 border border-surface-5/40 shadow-panel-lg',
  inset:    'bg-surface-1/60 border border-surface-4/50',
}

export function Panel({
  title,
  children,
  className,
  headerActions,
  collapsible = false,
  defaultOpen = true,
  variant = 'default',
}: PanelProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={cn('rounded-xl overflow-hidden', variantClasses[variant], className)}>
      {title && (
        <div
          className={cn(
            'flex items-center justify-between px-4 py-2.5',
            'border-b border-surface-4/70 bg-surface-3/20',
            collapsible && 'cursor-pointer select-none hover:bg-surface-3/40 transition-colors duration-150'
          )}
          onClick={collapsible ? () => setOpen((o) => !o) : undefined}
        >
          <span className="text-2xs font-bold uppercase tracking-[0.12em] text-text-secondary">
            {title}
          </span>
          <div className="flex items-center gap-2">
            {headerActions}
            {collapsible && (
              <ChevronDown
                size={11}
                className={cn(
                  'text-text-muted transition-transform duration-200',
                  !open && '-rotate-90'
                )}
              />
            )}
          </div>
        </div>
      )}
      {(!collapsible || open) && (
        <div className="p-4">{children}</div>
      )}
    </div>
  )
}

export function PanelSection({
  label,
  children,
  className,
}: {
  label?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted">
          {label}
        </p>
      )}
      {children}
    </div>
  )
}
