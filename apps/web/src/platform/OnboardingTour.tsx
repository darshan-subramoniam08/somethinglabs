import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, X } from 'lucide-react'
import { useClassroomStore } from '@/stores/classroomStore'

const STEPS = [
  { title: 'Pick a simulation', body: 'Browse the cards below and choose a physics or biology lab to explore.' },
  { title: 'Adjust the controls', body: 'Inside a lab, the left sidebar lets you change parameters and see the effect live.' },
  { title: 'Ask the AI tutor', body: 'The AI Mentor panel answers questions about exactly what you\'re seeing on screen.' },
  { title: 'Switch difficulty modes', body: 'Use the mode selector to move between Beginner, AP, and Engineering depth.' },
]

// Lightweight, skippable 4-step intro shown once to first-time visitors.
export function OnboardingTour() {
  const hasSeen = useClassroomStore((s) => s.hasSeenOnboarding)
  const setSeen = useClassroomStore((s) => s.setSeenOnboarding)
  const [step, setStep] = useState(0)

  if (hasSeen) return null

  const finish = () => setSeen(true)
  const isLast = step === STEPS.length - 1

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.25 }}
        className="fixed bottom-5 right-5 z-50 w-72 rounded-2xl border border-accent-cyan/30 bg-surface-1/95 backdrop-blur-md shadow-panel-lg p-4"
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            <Sparkles size={12} className="text-accent-cyan" />
            <span className="text-2xs font-bold text-accent-cyan uppercase tracking-wide">
              Step {step + 1} of {STEPS.length}
            </span>
          </div>
          <button onClick={finish} className="text-text-muted hover:text-text-secondary" title="Skip">
            <X size={13} />
          </button>
        </div>

        <p className="text-sm font-semibold text-text-primary">{STEPS[step].title}</p>
        <p className="text-xs text-text-muted leading-relaxed mt-1">{STEPS[step].body}</p>

        <div className="flex items-center justify-between mt-3">
          <button onClick={finish} className="text-2xs text-text-muted hover:text-text-secondary">Skip tour</button>
          <button
            onClick={() => (isLast ? finish() : setStep((s) => s + 1))}
            className="text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-3 py-1.5 rounded-lg hover:bg-accent-cyan/20 transition-all"
          >
            {isLast ? 'Got it' : 'Next'}
          </button>
        </div>

        <div className="flex gap-1 mt-3">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-accent-cyan' : 'bg-surface-4'}`} />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
