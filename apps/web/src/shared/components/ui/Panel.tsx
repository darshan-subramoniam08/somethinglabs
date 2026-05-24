import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

interface PanelProps {
  title?: string
  children: ReactNode
  className?: string
  headerActions?: ReactNode
  collapsible?: boolean
  defaultOpen?: boolean
}

export function Panel({
  title,
  children,
  className,
  headerActions,
}: PanelProps) {
  return (
    <div
      className={cn(
        'rounded-xl bg-surface-2 border border-surface-4 shadow-panel',
        'flex flex-col overflow-hidden',
        className
      )}
    >
      {title && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-surface-4">
          <span className="text-xs font-semibold uppercase tracking-widest text-text-secondary">
            {title}
          </span>
          {headerActions && (
            <div className="flex items-center gap-2">{headerActions}</div>
          )}
        </div>
      )}
      <div className="flex-1 p-4">{children}</div>
    </div>
  )
}

// Inset section inside a panel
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
        <p className="text-2xs font-medium uppercase tracking-wider text-text-muted">
          {label}
        </p>
      )}
      {children}
    </div>
  )
}
