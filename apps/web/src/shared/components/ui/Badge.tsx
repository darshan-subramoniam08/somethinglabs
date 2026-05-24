import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

type BadgeVariant = 'default' | 'cyan' | 'violet' | 'amber' | 'green' | 'red'

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-surface-3 text-text-secondary border-surface-4',
  cyan:    'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20',
  violet:  'bg-accent-violet/10 text-accent-violet border-accent-violet/20',
  amber:   'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
  green:   'bg-accent-green/10 text-accent-green border-accent-green/20',
  red:     'bg-accent-red/10 text-accent-red border-accent-red/20',
}

interface BadgeProps {
  children: ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-1.5 py-0.5 text-2xs font-semibold uppercase tracking-wider',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
