import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Check, X, Sparkles, WifiOff } from 'lucide-react'
import { ALL_FRQS, ALL_UNITS, UNIT_LABELS, frqsForUnit, type FrqPrompt } from '@/content'
import { gradeFrq, type GradeResult } from '@/shared/ai/gradeFrq'
import { recordFrqAttempt } from '@/shared/supabase/progressService'
import { cn } from '@/lib/cn'

export function FrqPractice() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()

  const unit = params.get('unit') ?? ALL_UNITS[0]
  const frqs = useMemo(() => (frqsForUnit(unit).length ? frqsForUnit(unit) : ALL_FRQS), [unit])

  const [frqId, setFrqId] = useState<string>(frqs[0]?.id ?? '')
  const frq: FrqPrompt | undefined = frqs.find((f) => f.id === frqId) ?? frqs[0]

  const [response, setResponse] = useState('')
  const [grading, setGrading] = useState(false)
  const [result, setResult] = useState<GradeResult | null>(null)

  const submit = async () => {
    if (!frq || !response.trim() || grading) return
    setGrading(true)
    setResult(null)
    const r = await gradeFrq(frq.prompt, frq.rubricPoints, response)
    setResult(r)
    setGrading(false)
    if (r.source !== 'stub') {
      recordFrqAttempt(frq.id, frq.apUnit, response, r.score, r.feedback, r.matchedPoints, r.missedPoints)
    }
  }

  const reset = () => { setResponse(''); setResult(null) }

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-4">
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={14} /> Home
        </button>
        <span className="text-xs font-semibold text-text-secondary">Free-Response Practice</span>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">
        {/* Unit + FRQ pickers */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={unit}
            onChange={(e) => { setParams({ unit: e.target.value }); const f = frqsForUnit(e.target.value); setFrqId(f[0]?.id ?? ''); reset() }}
            className="bg-surface-2 border border-surface-4 rounded-lg px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-cyan/50"
          >
            {ALL_UNITS.map((u) => <option key={u} value={u}>{UNIT_LABELS[u] ?? u}</option>)}
          </select>
          {frqs.length > 1 && (
            <div className="flex gap-1.5">
              {frqs.map((f, i) => (
                <button
                  key={f.id}
                  onClick={() => { setFrqId(f.id); reset() }}
                  className={cn('px-2.5 py-1.5 rounded-lg text-2xs font-semibold border transition-all',
                    f.id === frq?.id ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-surface-2 border-surface-4 text-text-secondary hover:text-text-primary')}
                >
                  FRQ {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>

        {frq && (
          <>
            {/* Prompt */}
            <div className="rounded-2xl border border-surface-4 bg-surface-1 p-5">
              <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">{frq.prompt}</p>
            </div>

            {/* Response textarea */}
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Write your full free-response answer here. Justify each step."
              rows={8}
              disabled={grading}
              className="w-full bg-surface-2 border border-surface-4 rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-cyan/50 leading-relaxed disabled:opacity-60"
            />

            <div className="flex items-center gap-2">
              <button
                onClick={submit}
                disabled={!response.trim() || grading}
                className={cn('inline-flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-lg border transition-all',
                  response.trim() && !grading ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20' : 'bg-surface-3/40 border-surface-4/60 text-text-muted cursor-not-allowed')}
              >
                <Sparkles size={13} /> {grading ? 'Grading…' : 'Submit for Grading'}
              </button>
              <span className="text-2xs text-text-muted">{frq.rubricPoints.length} rubric points</span>
            </div>

            {/* Result */}
            <AnimatePresence>
              {result && <GradeReport frq={frq} result={result} />}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  )
}

function GradeReport({ frq, result }: { frq: FrqPrompt; result: GradeResult }) {
  const offline = result.source === 'stub'

  if (offline) {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-accent-amber/30 bg-accent-amber/8 p-5 space-y-3">
        <div className="flex items-center gap-2 text-accent-amber">
          <WifiOff size={14} />
          <p className="text-sm font-semibold">AI grading is offline</p>
        </div>
        <p className="text-xs text-text-secondary">{result.feedback} Review the rubric points below and self-assess:</p>
        <ul className="space-y-1.5">
          {frq.rubricPoints.map((p, i) => (
            <li key={i} className="text-xs text-text-muted flex gap-2"><span className="text-text-muted">•</span>{p}</li>
          ))}
        </ul>
      </motion.div>
    )
  }

  const pct = Math.round(result.score * 100)
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-surface-4 bg-surface-1 p-5 space-y-4">
      {/* Score */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-text-primary">Score</p>
        <span className={cn('text-lg font-bold font-mono tabular-nums',
          pct >= 70 ? 'text-accent-green' : pct >= 40 ? 'text-accent-amber' : 'text-red-400')}>
          {result.matchedPoints.length}/{frq.rubricPoints.length} · {pct}%
        </span>
      </div>

      {/* Matched */}
      {result.matchedPoints.length > 0 && (
        <div className="space-y-1.5">
          {result.matchedPoints.map((p, i) => (
            <div key={i} className="flex gap-2 text-xs text-text-secondary">
              <Check size={13} className="text-accent-green shrink-0 mt-0.5" /> {p}
            </div>
          ))}
        </div>
      )}

      {/* Missed */}
      {result.missedPoints.length > 0 && (
        <div className="space-y-1.5 border-t border-surface-4/40 pt-3">
          <p className="text-2xs uppercase tracking-wide text-text-muted">Still needed</p>
          {result.missedPoints.map((p, i) => (
            <div key={i} className="flex gap-2 text-xs text-text-muted">
              <X size={13} className="text-red-400 shrink-0 mt-0.5" /> {p}
            </div>
          ))}
        </div>
      )}

      {/* Feedback */}
      {result.feedback && (
        <div className="border-t border-surface-4/40 pt-3">
          <p className="text-2xs uppercase tracking-wide text-text-muted mb-1">Feedback</p>
          <p className="text-xs text-text-secondary leading-relaxed">{result.feedback}</p>
        </div>
      )}
    </motion.div>
  )
}
