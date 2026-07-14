import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Check, X, FlaskConical, RotateCcw } from 'lucide-react'
import { questionsForSimulation, questionsForUnit, UNIT_LABELS, type BankQuestion } from '@/content'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'
import { recordQuestionAttempt } from '@/shared/supabase/progressService'
import { cn } from '@/lib/cn'

const LEVEL_STYLES: Record<string, string> = {
  beginner:    'text-accent-green border-accent-green/30 bg-accent-green/8',
  ap:          'text-accent-cyan border-accent-cyan/30 bg-accent-cyan/8',
  engineering: 'text-accent-violet border-accent-violet/30 bg-accent-violet/8',
}

function simTitle(simId?: string): string {
  if (simId && pluginRegistry.has(simId)) return pluginRegistry.get(simId).metadata.title
  return 'the lab'
}

export function QuestionPractice() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const sim = params.get('sim') ?? undefined
  const unit = params.get('unit') ?? undefined

  const questions = useMemo<BankQuestion[]>(() => {
    if (sim) return questionsForSimulation(sim)
    if (unit) return questionsForUnit(unit)
    return []
  }, [sim, unit])

  const heading = sim ? simTitle(sim) : unit ? (UNIT_LABELS[unit] ?? unit) : 'Question Bank'

  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answered, setAnswered] = useState(false)
  const [correctCount, setCorrectCount] = useState(0)

  const q = questions[index]
  const done = questions.length > 0 && index >= questions.length

  const choose = (i: number) => {
    if (answered || !q) return
    setSelected(i)
    setAnswered(true)
    const isCorrect = i === q.correctIndex
    if (isCorrect) setCorrectCount((c) => c + 1)
    recordQuestionAttempt(q.id, q.apUnit, q.simulationId ?? null, isCorrect, q.level)
  }

  const next = () => { setSelected(null); setAnswered(false); setIndex((i) => i + 1) }
  const restart = () => { setIndex(0); setSelected(null); setAnswered(false); setCorrectCount(0) }

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary">
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-4">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={14} /> Back
        </button>
        <span className="text-xs text-text-muted">
          {questions.length === 0 ? '' : done ? 'Complete' : `Question ${index + 1} of ${questions.length}`}
        </span>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <h1 className="text-lg font-bold text-text-primary mb-1">Test Your Knowledge</h1>
        <p className="text-xs text-text-muted mb-6">{heading}</p>

        {questions.length === 0 ? (
          <p className="text-sm text-text-muted">No questions available for this selection yet.</p>
        ) : done ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4 py-8">
            <p className="text-2xl font-bold text-text-primary">{correctCount}/{questions.length}</p>
            <p className="text-sm text-text-muted">{Math.round((correctCount / questions.length) * 100)}% correct</p>
            <div className="flex items-center justify-center gap-2">
              <button onClick={restart} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary border border-surface-4 bg-surface-2 px-4 py-2 rounded-lg hover:text-text-primary transition-all">
                <RotateCcw size={13} /> Retry
              </button>
              <button onClick={() => navigate('/')} className="text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2 rounded-lg hover:bg-accent-cyan/20 transition-all">Done</button>
            </div>
          </motion.div>
        ) : q ? (
          <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <span className={cn('inline-block text-2xs font-semibold px-2 py-0.5 rounded-full border', LEVEL_STYLES[q.level])}>
              {q.level === 'ap' ? 'AP' : q.level.charAt(0).toUpperCase() + q.level.slice(1)}
            </span>
            <p className="text-base font-semibold text-text-primary leading-snug">{q.question}</p>

            <div className="space-y-2">
              {q.options.map((opt, i) => {
                const isCorrect = i === q.correctIndex
                const isChosen = i === selected
                return (
                  <button
                    key={i}
                    onClick={() => choose(i)}
                    disabled={answered}
                    className={cn('w-full text-left px-4 py-3 rounded-xl border text-sm transition-all',
                      !answered && 'bg-surface-2 border-surface-4 text-text-secondary hover:border-surface-5/60 hover:text-text-primary',
                      answered && isCorrect && 'bg-accent-green/10 border-accent-green/40 text-accent-green',
                      answered && isChosen && !isCorrect && 'bg-red-500/10 border-red-500/40 text-red-400',
                      answered && !isChosen && !isCorrect && 'bg-surface-2/50 border-surface-4/50 text-text-muted',
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      {answered && isCorrect && <Check size={14} className="shrink-0" />}
                      {answered && isChosen && !isCorrect && <X size={14} className="shrink-0" />}
                      {opt}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Explanation + back-link to the simulation */}
            <AnimatePresence>
              {answered && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  className="rounded-xl border border-surface-4/60 bg-surface-3/25 p-4 overflow-hidden">
                  <p className="text-xs text-text-secondary leading-relaxed">{q.explanation}</p>
                  {selected !== q.correctIndex && q.simulationId && pluginRegistry.has(q.simulationId) && (
                    <Link
                      to={`/sim/${q.simulationId}`}
                      className="inline-flex items-center gap-1.5 text-2xs font-semibold text-accent-cyan hover:text-text-primary transition-colors mt-2.5"
                    >
                      <FlaskConical size={11} />
                      Try this in the {simTitle(q.simulationId)} lab to see it directly →
                    </Link>
                  )}
                  <div className="mt-3">
                    <button onClick={next} className="text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-1.5 rounded-lg hover:bg-accent-cyan/20 transition-all">
                      {index + 1 >= questions.length ? 'See results' : 'Next question'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : null}
      </div>
    </div>
  )
}
