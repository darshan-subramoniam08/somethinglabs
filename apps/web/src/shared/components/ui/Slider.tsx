import { useId } from 'react'
import { cn } from '@/lib/cn'
import { formatSci } from '@/lib/math'

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
  disabled?: boolean
  className?: string
  color?: string
}

export function Slider({
  label,
  value,
  min,
  max,
  step = (max - min) / 100,
  unit,
  onChange,
  disabled,
  className,
  color = '#22d3ee',
}: SliderProps) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div
      className={cn('space-y-1.5', disabled && 'opacity-40', className)}
      style={{ '--slider-thumb-color': color } as React.CSSProperties}
    >
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs text-text-secondary font-medium">
          {label}
        </label>
        <span className="font-mono text-xs font-semibold text-text-primary tabular-nums">
          {formatSci(value, 3)}
          {unit && <span className="text-text-muted font-normal ml-0.5">{unit}</span>}
        </span>
      </div>
      <div className="relative h-1 rounded-full bg-surface-4">
        {/* Filled track */}
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-none"
          style={{ width: `${pct}%`, backgroundColor: color, opacity: 0.9 }}
        />
        {/* Track glow */}
        <div
          className="absolute inset-y-0 left-0 rounded-full blur-sm"
          style={{ width: `${pct}%`, backgroundColor: color, opacity: 0.3 }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          style={{ height: '20px', marginTop: '-8px' }}
        />
      </div>
    </div>
  )
}
