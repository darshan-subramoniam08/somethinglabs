import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ConceptGlossaryEntry } from '@/types/ai'
import type { ReactNode } from 'react'

interface GlossaryTooltipProps {
  entry: ConceptGlossaryEntry
  children: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
}

export function GlossaryTooltip({ entry, children, side = 'right' }: GlossaryTooltipProps) {
  const [visible, setVisible] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const show = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setVisible(true)
  }
  const hide = () => {
    timeoutRef.current = setTimeout(() => setVisible(false), 80)
  }

  const positionClasses: Record<string, string> = {
    right:  'left-full ml-2 top-1/2 -translate-y-1/2',
    left:   'right-full mr-2 top-1/2 -translate-y-1/2',
    top:    'bottom-full mb-2 left-1/2 -translate-x-1/2',
    bottom: 'top-full mt-2 left-1/2 -translate-x-1/2',
  }

  return (
    <span
      className="relative cursor-help"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.12 }}
            className={[
              'absolute z-50 w-56 pointer-events-none',
              positionClasses[side] ?? positionClasses.right,
            ].join(' ')}
            onMouseEnter={show}
            onMouseLeave={hide}
          >
            <div className="rounded-xl border border-surface-4/80 bg-surface-2 shadow-panel-lg overflow-hidden">
              {/* Symbol + name header */}
              <div
                className="px-3 py-2 border-b border-surface-4/50"
                style={{ borderLeftColor: entry.color, borderLeftWidth: 2 }}
              >
                <div className="flex items-baseline gap-2">
                  <span
                    className="font-mono font-bold text-base leading-none"
                    style={{ color: entry.color }}
                  >
                    {entry.symbol}
                  </span>
                  <span className="text-xs font-semibold text-text-primary">{entry.name}</span>
                </div>
              </div>

              <div className="px-3 py-2.5 space-y-2">
                {/* Definition */}
                <p className="text-xs text-text-secondary leading-relaxed">{entry.definition}</p>

                {/* Equation */}
                {entry.equation && (
                  <div className="font-mono text-xs text-accent-cyan bg-accent-cyan/8 border border-accent-cyan/20 px-2 py-1 rounded-md">
                    {entry.equation}
                  </div>
                )}

                {/* Intuition */}
                <div className="border-t border-surface-4/30 pt-2">
                  <p className="text-2xs text-text-muted leading-relaxed">{entry.intuition}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  )
}
