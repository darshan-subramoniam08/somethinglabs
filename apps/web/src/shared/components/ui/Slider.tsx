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
  color?: string  // accent color class, e.g. 'accent-cyan'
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
    <div className={cn('space-y-1.5', disabled && 'opacity-40', className)}>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs text-text-secondary font-medium">
          {label}
        </label>
        <span className="font-mono text-xs text-text-primary">
          {formatSci(value, 3)}{unit && <span className="text-text-muted ml-0.5">{unit}</span>}
        </span>
      </div>
      <div className="relative h-1.5 rounded-full bg-surface-4">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${pct}%`, backgroundColor: color }}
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
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
      </div>
    </div>
  )
}
