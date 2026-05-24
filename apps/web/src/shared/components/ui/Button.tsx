import { cn } from '@/lib/cn'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg' | 'icon'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
  loading?: boolean
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-accent-cyan text-surface-0 font-semibold hover:brightness-110 active:brightness-90 hover:shadow-cyan-glow',
  secondary:
    'bg-surface-3 text-text-primary border border-surface-4 hover:bg-surface-3/80 hover:border-surface-5/60 active:bg-surface-3',
  ghost:
    'text-text-secondary hover:text-text-primary hover:bg-surface-3/60 active:bg-surface-3',
  danger:
    'bg-accent-red/10 text-accent-red border border-accent-red/30 hover:bg-accent-red/20',
}

const sizeClasses: Record<Size, string> = {
  sm:   'h-7 px-3 text-xs rounded-lg',
  md:   'h-9 px-4 text-sm rounded-xl',
  lg:   'h-11 px-6 text-base rounded-xl',
  icon: 'h-9 w-9 rounded-xl',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  children,
  loading,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
