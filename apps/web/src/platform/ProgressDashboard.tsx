import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Flame, Layers, ChevronRight, Lightbulb } from 'lucide-react'
import { ALL_UNITS, UNIT_LABELS } from '@/content'
import { getMasteryByUnit, getStreak, getDueFlashcards } from '@/shared/supabase/progressService'
import { cn } from '@/lib/cn'

type Mastery = Record<string, { attempted: number; correct: number; accuracy: number }>

// Deterministic "recommended next step" — no AI.
function recommend(mastery: Mastery, dueCount: number): { label: string; to: string } {
  // 1) A struggling unit with enough evidence (<60% over ≥5 attempts)
  const weak = ALL_UNITS
    .map((u) => ({ u, m: mastery[u] }))
    .filter((x) => x.m && x.m.attempted >= 5 && x.m.accuracy < 0.6)
    .sort((a, b) => a.m!.accuracy - b.m!.accuracy)
  if (weak.length) {
    return { label: `Focus on ${UNIT_LABELS[weak[0].u] ?? weak[0].u} — accuracy is below 60%`, to: `/practice?unit=${weak[0].u}` }
  }
  // 2) Cards due for review
  if (dueCount > 0) {
    return { label: `Review ${dueCount} flashcard${dueCount === 1 ? '' : 's'} due today`, to: '/review' }
  }
  // 3) The least-attempted unit
  const least = [...ALL_UNITS].sort((a, b) => (mastery[a]?.attempted ?? 0) - (mastery[b]?.attempted ?? 0))[0]
  return { label: `Explore ${UNIT_LABELS[least] ?? least} — you've practiced it least`, to: `/practice?unit=${least}` }
}

export function ProgressDashboard() {
  const navigate = useNavigate()
  const [mastery, setMastery] = useState<Mastery>({})
  const [streak, setStreak] = useState(0)
  const [dueCount, setDueCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([getMasteryByUnit(), getStreak(), getDueFlashcards()]).then(([m, s, due]) => {
      if (!alive) return
      setMastery(m); setStreak(s); setDueCount(due.length); setLoading(false)
    })
    return () => { alive = false }
  }, [])

  const totalAttempts = Object.values(mastery).reduce((sum, m) => sum + m.attempted, 0)
  const rec = recommend(mastery, dueCount)

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary">
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-4">
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={14} /> Home
        </button>
        <span className="text-xs font-semibold text-text-secondary">Progress</span>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {loading ? (
          <p className="text-sm text-text-muted">Loading your progress…</p>
        ) : (
          <>
            {/* Top row: streak + due */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-surface-4 bg-surface-1 p-4 flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-amber/10 border border-accent-amber/25">
                  <Flame size={18} className="text-accent-amber" />
                </div>
                <div>
                  <p className="text-xl font-bold text-text-primary tabular-nums">{streak}</p>
                  <p className="text-2xs text-text-muted">day streak</p>
                </div>
              </div>
              <Link to="/review" className="rounded-2xl border border-surface-4 bg-surface-1 p-4 flex items-center gap-3 hover:border-surface-5/60 transition-colors">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/25">
                  <Layers size={18} className="text-accent-cyan" />
                </div>
                <div className="flex-1">
                  <p className="text-xl font-bold text-text-primary tabular-nums">{dueCount}</p>
                  <p className="text-2xs text-text-muted">cards due today</p>
                </div>
                <ChevronRight size={16} className="text-text-muted" />
              </Link>
            </div>

            {/* Recommended next step (deterministic) */}
            <Link to={rec.to} className="block rounded-2xl border border-accent-cyan/25 bg-accent-cyan/5 p-4 hover:bg-accent-cyan/10 transition-colors">
              <div className="flex items-start gap-3">
                <Lightbulb size={16} className="text-accent-cyan shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-2xs uppercase tracking-wide text-accent-cyan font-semibold mb-0.5">Recommended next step</p>
                  <p className="text-sm text-text-primary">{rec.label}</p>
                </div>
                <ChevronRight size={16} className="text-accent-cyan/70 shrink-0 mt-0.5" />
              </div>
            </Link>

            {/* Per-unit mastery */}
            <div>
              <p className="text-2xs uppercase tracking-[0.1em] text-text-muted mb-3">Mastery by unit</p>
              {totalAttempts === 0 ? (
                <div className="rounded-2xl border border-surface-4 bg-surface-1 p-6 text-center">
                  <p className="text-sm font-semibold text-text-primary">No practice yet</p>
                  <p className="text-xs text-text-muted mt-1">Answer questions from any simulation or the practice sets to start building your mastery map.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {ALL_UNITS.map((u) => <UnitRow key={u} unit={u} m={mastery[u]} />)}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function UnitRow({ unit, m }: { unit: string; m?: { attempted: number; correct: number; accuracy: number } }) {
  const attempted = m?.attempted ?? 0
  const correct = m?.correct ?? 0
  const pct = Math.round((m?.accuracy ?? 0) * 100)
  const lowSample = attempted > 0 && attempted < 5
  const notStarted = attempted === 0

  return (
    <div className="rounded-xl border border-surface-4 bg-surface-1 p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-semibold text-text-primary">{UNIT_LABELS[unit] ?? unit}</p>
        <div className="flex items-center gap-2">
          {notStarted ? (
            <span className="text-2xs text-text-muted">Not started</span>
          ) : (
            <>
              <span className="text-xs font-mono text-text-secondary tabular-nums">{correct}/{attempted}</span>
              <span className={cn('text-sm font-bold font-mono tabular-nums',
                lowSample ? 'text-text-muted' : pct >= 70 ? 'text-accent-green' : pct >= 50 ? 'text-accent-amber' : 'text-red-400')}>
                {pct}%
              </span>
              {lowSample && <span className="text-2xs text-accent-amber/80 border border-accent-amber/25 rounded px-1.5 py-0.5">low sample</span>}
            </>
          )}
        </div>
      </div>

      {/* Accuracy bar — dashed/faded when low-sample so it reads as tentative */}
      <div className="h-1.5 rounded-full bg-surface-3/60 overflow-hidden mb-2.5">
        {!notStarted && (
          <div
            className={cn('h-full rounded-full', lowSample ? 'opacity-40' : '', pct >= 70 ? 'bg-accent-green' : pct >= 50 ? 'bg-accent-amber' : 'bg-red-400')}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>

      <Link to={`/practice?unit=${unit}`} className="inline-flex items-center gap-1 text-2xs font-semibold text-accent-cyan hover:text-text-primary transition-colors">
        Practice this unit <ChevronRight size={11} />
      </Link>
    </div>
  )
}
