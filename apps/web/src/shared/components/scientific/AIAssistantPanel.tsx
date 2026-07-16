import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, ChevronDown, RefreshCw, Zap, GraduationCap } from 'lucide-react'
import { questionsForSimulation } from '@/content'
import { useAI } from '@/shared/ai/AIContext'
import type { AISource, FallbackReason } from '@/shared/ai/AIService'
import { useEducationalStore } from '@/stores/educationalStore'
import type { ConversationEntry } from '@/stores/educationalStore'
import { useHighlightStore } from '@/stores/highlightStore'
import type { SimulationContext } from '@/types/ai'
import { cn } from '@/lib/cn'

// Parses [highlight:id1,id2] tags from text and returns { cleaned, ids }
function parseHighlightTags(text: string): { cleaned: string; ids: string[] } {
  const ids: string[] = []
  const cleaned = text.replace(/\[highlight:([^\]]+)\]/g, (_, inner: string) => {
    ids.push(...inner.split(',').map((s) => s.trim()).filter(Boolean))
    return ''
  }).trim()
  return { cleaned, ids }
}

const MODE_LABELS = {
  beginner:    { label: 'Beginner',    color: 'text-accent-green',  border: 'border-accent-green/30',  bg: 'bg-accent-green/8' },
  ap:          { label: 'AP',          color: 'text-accent-blue',   border: 'border-accent-blue/30',   bg: 'bg-accent-blue/8' },
  engineering: { label: 'Engineering', color: 'text-accent-violet', border: 'border-accent-violet/30', bg: 'bg-accent-violet/8' },
}

const SOURCE_LABELS: Record<AISource, { label: string; dot: string }> = {
  'gemini':        { label: 'Gemini',            dot: 'bg-accent-cyan' },
  'gemini-cached': { label: 'Gemini (cached)',   dot: 'bg-accent-cyan' },
  'stub':          { label: 'SmartStub',         dot: 'bg-accent-amber' },
  'offline':       { label: 'SmartStub — Offline', dot: 'bg-text-muted' },
}

interface AIAssistantPanelProps {
  context: SimulationContext
  chips: string[]
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-accent-cyan"
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.18 }}
        />
      ))}
    </div>
  )
}

function SourceBadge({ source }: { source: AISource }) {
  const s = SOURCE_LABELS[source]
  return (
    <span className="inline-flex items-center gap-1 text-2xs text-text-muted">
      <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', s.dot)} />
      {s.label}
    </span>
  )
}

function ConversationCard({ entry }: { entry: ConversationEntry }) {
  const [expanded, setExpanded] = useState(false)
  const modeStyle = MODE_LABELS[entry.response?.level as keyof typeof MODE_LABELS] ?? MODE_LABELS.beginner
  const { setHighlights, clearHighlights } = useHighlightStore()

  // Parse and dispatch highlight tags when a response finishes loading
  const responseBody = entry.response?.body ?? ''
  useEffect(() => {
    if (entry.isLoading || !responseBody) return
    const { ids } = parseHighlightTags(responseBody)
    if (ids.length > 0) {
      setHighlights(ids)
      const timer = setTimeout(clearHighlights, 6000)  // auto-clear after 6s
      return () => clearTimeout(timer)
    }
  }, [entry.isLoading, responseBody, setHighlights, clearHighlights])

  // Display body with highlight tags stripped
  const displayBody = responseBody ? parseHighlightTags(responseBody).cleaned : ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-surface-4/60 bg-surface-3/25 overflow-hidden"
    >
      {/* Question */}
      <div className="px-3 pt-2.5 pb-2 border-b border-surface-4/40">
        <p className="text-xs text-text-secondary font-medium leading-snug">
          <span className="text-text-muted mr-1.5">Q:</span>
          {entry.question}
        </p>
      </div>

      {/* Response body */}
      <div className="px-3 py-2.5">
        {entry.isLoading ? (
          entry.streamingBody ? (
            <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-wrap">
              {entry.streamingBody}
              <motion.span
                className="inline-block w-0.5 h-3.5 ml-0.5 bg-accent-cyan align-middle"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              />
            </p>
          ) : (
            <TypingDots />
          )
        ) : entry.response ? (
          <>
            <p className="text-xs font-semibold text-text-primary mb-1.5 leading-snug">
              {entry.response.headline}
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">
              {displayBody || entry.response.body}
            </p>

            {/* Equations */}
            {entry.response.equations && entry.response.equations.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {entry.response.equations.slice(0, 3).map((eq, i) => (
                  <span
                    key={i}
                    className="font-mono text-2xs text-accent-cyan bg-accent-cyan/8 border border-accent-cyan/20 px-2 py-0.5 rounded-md"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            )}

            {/* Deep dive toggle */}
            {entry.response.deepDive && (
              <div className="mt-2.5 border-t border-surface-4/30 pt-2">
                <button
                  onClick={() => setExpanded((x) => !x)}
                  className="flex items-center gap-1.5 text-2xs text-text-muted hover:text-text-secondary transition-colors"
                >
                  <ChevronDown
                    size={10}
                    className={cn('transition-transform duration-200', expanded && 'rotate-180')}
                  />
                  {expanded ? 'Less' : 'Deeper dive'}
                </button>
                <AnimatePresence>
                  {expanded && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="text-xs text-text-muted leading-relaxed mt-1.5 overflow-hidden"
                    >
                      {entry.response.deepDive}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Misconception note */}
            {entry.response.misconceptionNote && (
              <div className="mt-2 p-2 rounded-lg bg-accent-amber/8 border border-accent-amber/25">
                <p className="text-2xs text-accent-amber leading-relaxed">
                  ⚠ {entry.response.misconceptionNote}
                </p>
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Footer: level badge + source */}
      {entry.response && !entry.isLoading && (
        <div className="px-3 pb-2 flex items-center justify-between">
          <span
            className={cn(
              'inline-block text-2xs font-semibold px-2 py-0.5 rounded-full border',
              modeStyle.color, modeStyle.border, modeStyle.bg,
            )}
          >
            {modeStyle.label}
          </span>
          {entry.source && <SourceBadge source={entry.source} />}
        </div>
      )}
    </motion.div>
  )
}

function MisconceptionAlert() {
  const misconception      = useEducationalStore((s) => s.activeMisconception)
  const clearMisconception = useEducationalStore((s) => s.setActiveMisconception)

  useEffect(() => {
    if (!misconception) return
    const timer = setTimeout(() => clearMisconception(null), 30_000)
    return () => clearTimeout(timer)
  }, [misconception, clearMisconception])

  if (!misconception) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      className="rounded-xl border border-accent-amber/40 bg-accent-amber/6 p-3"
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5">
          <Zap size={11} className="text-accent-amber shrink-0 mt-px" />
          <p className="text-2xs font-bold text-accent-amber uppercase tracking-wide">Pattern Detected</p>
        </div>
        <button
          onClick={() => clearMisconception(null)}
          className="text-2xs text-text-muted hover:text-text-secondary transition-colors leading-none mt-px"
        >
          ×
        </button>
      </div>
      <p className="text-xs text-text-secondary leading-snug mb-2">{misconception.description}</p>
      <div className="border-t border-accent-amber/20 pt-2">
        <p className="text-xs font-semibold text-text-primary mb-1">{misconception.correction.headline}</p>
        <p className="text-xs text-text-muted leading-relaxed">{misconception.correction.body}</p>
      </div>
    </motion.div>
  )
}

export function AIAssistantPanel({ context, chips }: AIAssistantPanelProps) {
  const ai = useAI()
  const { conversationHistory, addConversation, updateConversation, appendStreamingBody, clearConversation } =
    useEducationalStore()

  const [inputValue, setInputValue]     = useState('')
  const [isAsking, setIsAsking]         = useState(false)
  const [offlineReason, setOfflineReason] = useState<FallbackReason | null>(null)
  const scrollRef  = useRef<HTMLDivElement>(null)
  const abortedRef = useRef(false)

  // Check if the service supports streaming
  const supportsStreaming = typeof ai.answerWhyStreaming === 'function'

  // Auto-scroll to newest entry
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [conversationHistory.length])

  // Stop consuming any in-flight stream on unmount
  useEffect(() => () => { abortedRef.current = true }, [])

  const ask = useCallback(
    (question: string) => {
      if (!question.trim() || isAsking) return
      setIsAsking(true)
      setInputValue('')

      const id = `conv-${Date.now()}`
      addConversation({ id, question, response: null, isLoading: true, timestamp: Date.now(), streamingBody: '' })

      if (supportsStreaming && ai.answerWhyStreaming) {
        abortedRef.current = false
        const run = async () => {
          let accumulated = ''
          let headline    = ''
          let source: AISource = 'gemini'
          let fellBack    = false
          let reason: FallbackReason | null = null
          try {
            for await (const chunk of ai.answerWhyStreaming!(question, context, context.mode)) {
              if (abortedRef.current) return
              if (chunk.delta) {
                accumulated += chunk.delta
                appendStreamingBody(id, chunk.delta)
              }
              if (chunk.fellBack) { fellBack = true; if (chunk.reason) reason = chunk.reason }
              if (chunk.done) {
                headline = chunk.headline || accumulated.split('. ')[0] || 'Response'
                if (fellBack || chunk.source === 'stub') source = 'offline'
                else if (chunk.source === 'gemini-cached') source = 'gemini-cached'
                else source = 'gemini'
              }
            }
            if (fellBack) setOfflineReason(reason ?? 'offline')
            else setOfflineReason(null)
            updateConversation(id, {
              response: { headline: headline || 'Response', body: accumulated, level: context.mode },
              isLoading: false,
              streamingBody: undefined,
              source,
            })
          } catch (err) {
            updateConversation(id, {
              response: { headline: 'Error', body: (err as Error).message, level: context.mode },
              isLoading: false,
              streamingBody: undefined,
              source: 'offline',
            })
          } finally {
            setIsAsking(false)
          }
        }
        run()
      } else {
        ai.answerWhy(question, context, context.mode)
          .then((response) => {
            updateConversation(id, { response, isLoading: false, source: 'stub' })
          })
          .catch(() => {
            updateConversation(id, {
              response: { headline: 'Unable to fetch explanation', body: 'Check the AI service connection.', level: context.mode },
              isLoading: false,
              source: 'offline',
            })
          })
          .finally(() => setIsAsking(false))
      }
    },
    [ai, context, isAsking, supportsStreaming, addConversation, updateConversation, appendStreamingBody],
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    ask(inputValue)
  }

  const modeStyle = MODE_LABELS[context.mode as keyof typeof MODE_LABELS] ?? MODE_LABELS.beginner

  return (
    <div className="flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-5 h-5 rounded-md bg-accent-cyan/10 border border-accent-cyan/20">
            <Sparkles size={10} className="text-accent-cyan" />
          </div>
          <span className="text-2xs text-text-muted">Responds in</span>
          <span className={cn('text-2xs font-semibold px-1.5 py-0.5 rounded border', modeStyle.color, modeStyle.border, modeStyle.bg)}>
            {modeStyle.label} mode
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Live source indicator */}
          {supportsStreaming && (
            <span className="inline-flex items-center gap-1 text-2xs text-text-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan animate-pulse-slow" />
              Gemini
            </span>
          )}
          {conversationHistory.length > 0 && (
            <button
              onClick={clearConversation}
              className="flex items-center gap-1 text-2xs text-text-muted hover:text-text-secondary transition-colors"
              title="Clear conversation"
            >
              <RefreshCw size={9} />
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Test Your Knowledge — links to this simulation's tagged questions */}
      {questionsForSimulation(context.simulationId).length > 0 && (
        <Link
          to={`/practice?sim=${context.simulationId}`}
          className="flex items-center gap-2 rounded-lg border border-accent-violet/25 bg-accent-violet/8 px-3 py-2 hover:bg-accent-violet/14 transition-colors"
        >
          <GraduationCap size={13} className="text-accent-violet shrink-0" />
          <span className="text-2xs font-semibold text-accent-violet">Test your knowledge</span>
          <span className="text-2xs text-text-muted ml-auto">{questionsForSimulation(context.simulationId).length} questions →</span>
        </Link>
      )}

      {/* Misconception alert */}
      <AnimatePresence>
        <MisconceptionAlert />
      </AnimatePresence>

      {/* Offline fallback note — message depends on WHY we fell back */}
      {offlineReason && (
        <div className={cn(
          'flex items-start justify-between gap-2 rounded-lg border px-2.5 py-1.5',
          offlineReason === 'backend_unreachable'
            ? 'border-red-500/30 bg-red-500/8'
            : 'border-accent-amber/30 bg-accent-amber/8',
        )}>
          <p className={cn('text-2xs leading-snug', offlineReason === 'backend_unreachable' ? 'text-red-400' : 'text-accent-amber')}>
            {offlineReason === 'backend_unreachable'
              ? "Can't reach the AI backend — is it running? Using the offline tutor. (Start it with pnpm dev.)"
              : offlineReason === 'no_api_key'
              ? 'No AI key configured on the server — using the offline tutor.'
              : offlineReason === 'rate_limited'
              ? 'AI rate limit reached — using the offline tutor for now.'
              : 'Connected in offline mode — responses are pattern-based, not live AI.'}
          </p>
          <button
            onClick={() => setOfflineReason(null)}
            className="text-2xs text-text-muted hover:text-text-secondary leading-none shrink-0"
            title="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      {/* Context chips / suggested questions */}
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <button
            key={chip}
            onClick={() => ask(chip)}
            disabled={isAsking}
            className={cn(
              'px-2.5 py-1 rounded-lg text-2xs font-medium border transition-all duration-150',
              'bg-surface-3/40 text-text-secondary border-surface-4/60',
              'hover:bg-surface-3/80 hover:text-text-primary hover:border-surface-5/40',
              isAsking && 'opacity-50 cursor-not-allowed',
            )}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Conversation history */}
      <div
        ref={scrollRef}
        className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-0.5"
        style={{ scrollbarWidth: 'thin' }}
      >
        {conversationHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 gap-2 rounded-xl border border-surface-4/40 bg-surface-3/10">
            <Sparkles size={18} className="text-text-muted/40" />
            <p className="text-2xs text-text-muted text-center leading-relaxed">
              Ask a question or tap a chip above.<br />
              Explanations adapt to your current mode.
            </p>
          </div>
        ) : (
          conversationHistory.map((entry) => (
            <ConversationCard key={entry.id} entry={entry} />
          ))
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-center">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask anything about this simulation…"
          disabled={isAsking}
          className={cn(
            'flex-1 bg-surface-3/40 border border-surface-4/70 rounded-lg px-3 py-2',
            'text-xs text-text-primary placeholder:text-text-muted',
            'focus:outline-none focus:border-accent-cyan/50 focus:bg-surface-3/60',
            'transition-all duration-150',
            isAsking && 'opacity-60 cursor-not-allowed',
          )}
        />
        <button
          type="submit"
          disabled={!inputValue.trim() || isAsking}
          className={cn(
            'flex items-center justify-center w-8 h-8 rounded-lg border transition-all duration-150 shrink-0',
            inputValue.trim() && !isAsking
              ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20 hover:shadow-cyan-glow'
              : 'bg-surface-3/40 border-surface-4/60 text-text-muted cursor-not-allowed',
          )}
        >
          <Send size={13} />
        </button>
      </form>
    </div>
  )
}
