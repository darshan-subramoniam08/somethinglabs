import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, RotateCcw, Check } from 'lucide-react'
import { ALL_FLASHCARDS, flashcardById, type BankFlashcard } from '@/content'
import { getDueFlashcards, recordFlashcardReview } from '@/shared/supabase/progressService'
import { cn } from '@/lib/cn'

type Quality = 0 | 1 | 2

// Loads the review queue: cards due today (from persisted SM-2 schedule).
// If nothing is due (brand-new user, or offline), fall back to studying the
// whole deck as new cards so a session is always possible.
function useReviewQueue(): { queue: BankFlashcard[]; loading: boolean } {
  const [queue, setQueue] = useState<BankFlashcard[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    getDueFlashcards().then((dueIds) => {
      if (!alive) return
      const due = dueIds.map(flashcardById).filter((c): c is BankFlashcard => !!c)
      setQueue(due.length > 0 ? due : ALL_FLASHCARDS)
      setLoading(false)
    })
    return () => { alive = false }
  }, [])

  return { queue, loading }
}

export function ReviewSession() {
  const navigate = useNavigate()
  const { queue, loading } = useReviewQueue()

  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  // Tally resulting intervals so the summary can report scheduling accurately.
  const [intervals, setIntervals] = useState<number[]>([])

  const card = queue[index]
  const done = !loading && queue.length > 0 && index >= queue.length

  const grade = async (quality: Quality) => {
    if (!card) return
    const interval = await recordFlashcardReview(card.id, quality)
    setIntervals((xs) => [...xs, interval])
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  const summary = useMemo(() => {
    const reviewed = intervals.length
    const againTomorrow = intervals.filter((d) => d <= 1).length
    const soon = intervals.filter((d) => d > 1 && d < 6).length
    const later = intervals.filter((d) => d >= 6).length
    return { reviewed, againTomorrow, soon, later }
  }, [intervals])

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-4">
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={14} /> Home
        </button>
        <span className="text-xs text-text-muted">
          {loading ? '' : done ? 'Session complete' : `Card ${Math.min(index + 1, queue.length)} of ${queue.length}`}
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        {loading ? (
          <p className="text-sm text-text-muted">Loading review queue…</p>
        ) : queue.length === 0 ? (
          <p className="text-sm text-text-muted">No cards to review right now.</p>
        ) : done ? (
          <SummaryCard summary={summary} onRestart={() => { setIndex(0); setIntervals([]); setFlipped(false) }} onHome={() => navigate('/')} />
        ) : (
          <div className="w-full max-w-lg">
            {/* Flashcard */}
            <motion.button
              key={card.id + String(flipped)}
              onClick={() => setFlipped((f) => !f)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="w-full min-h-[220px] rounded-2xl border border-surface-4 bg-surface-1 p-8 flex flex-col items-center justify-center text-center shadow-panel hover:border-surface-5/60 transition-colors"
            >
              <span className="text-2xs uppercase tracking-[0.15em] text-text-muted mb-3">
                {flipped ? 'Answer' : 'Question'} · tap to flip
              </span>
              <p className={cn('leading-relaxed', flipped ? 'text-sm text-text-secondary' : 'text-base font-semibold text-text-primary')}>
                {flipped ? card.back : card.front}
              </p>
            </motion.button>

            {/* Grade buttons (only after flip) */}
            <AnimatePresence>
              {flipped && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-3 gap-2 mt-4"
                >
                  <GradeBtn label="Again" hint="< 1 day" color="red" onClick={() => grade(0)} />
                  <GradeBtn label="Good" hint="on track" color="cyan" onClick={() => grade(1)} />
                  <GradeBtn label="Easy" hint="longer gap" color="green" onClick={() => grade(2)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}

function GradeBtn({ label, hint, color, onClick }: { label: string; hint: string; color: 'red' | 'cyan' | 'green'; onClick: () => void }) {
  const styles = {
    red:   'border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20',
    cyan:  'border-accent-cyan/30 bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20',
    green: 'border-accent-green/30 bg-accent-green/10 text-accent-green hover:bg-accent-green/20',
  }[color]
  return (
    <button onClick={onClick} className={cn('flex flex-col items-center gap-0.5 py-3 rounded-xl border font-semibold transition-all', styles)}>
      <span className="text-sm">{label}</span>
      <span className="text-2xs opacity-70">{hint}</span>
    </button>
  )
}

function SummaryCard({ summary, onRestart, onHome }: { summary: { reviewed: number; againTomorrow: number; soon: number; later: number }; onRestart: () => void; onHome: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md text-center space-y-5">
      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-accent-green/10 border border-accent-green/25 mx-auto">
        <Check size={22} className="text-accent-green" />
      </div>
      <div>
        <p className="text-lg font-bold text-text-primary">{summary.reviewed} card{summary.reviewed === 1 ? '' : 's'} reviewed</p>
        <p className="text-sm text-text-muted mt-1">
          {summary.againTomorrow} due again tomorrow · {summary.soon} in a few days · {summary.later} not due for 6+ days
        </p>
      </div>
      <div className="flex items-center justify-center gap-2">
        <button onClick={onRestart} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary border border-surface-4 bg-surface-2 px-4 py-2 rounded-lg hover:text-text-primary transition-all">
          <RotateCcw size={13} /> Review again
        </button>
        <button onClick={onHome} className="text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2 rounded-lg hover:bg-accent-cyan/20 transition-all">
          Done
        </button>
      </div>
    </motion.div>
  )
}
