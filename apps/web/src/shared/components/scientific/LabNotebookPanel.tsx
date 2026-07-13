import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Sparkles, RefreshCw } from 'lucide-react'
import { useAI } from '@/shared/ai/AIContext'
import type { AISource } from '@/shared/ai/AIService'
import { useEducationalStore } from '@/stores/educationalStore'
import { useSimulationStore } from '@/stores/simulationStore'
import type { SimulationContext } from '@/types/ai'
import { cn } from '@/lib/cn'

interface NotebookEntry {
  timestamp: number
  summary: string
  source: AISource
}

export function LabNotebookPanel({ context }: { context: SimulationContext }) {
  const ai = useAI()
  const conversationHistory = useEducationalStore((s) => s.conversationHistory)
  const elapsedTime         = useSimulationStore((s) => s.elapsedTime)

  const [entry, setEntry]           = useState<NotebookEntry | null>(null)
  const [streamingText, setStreaming] = useState('')
  const [isGenerating, setGenerating] = useState(false)

  const supportsStreaming = typeof ai.answerWhyStreaming === 'function'

  const sessionStats = {
    duration:  elapsedTime,
    questions: conversationHistory.length,
  }

  const buildPrompt = () => {
    const questionLog = conversationHistory
      .slice(-5)
      .map((e) => `• ${e.question}`)
      .join('\n')

    return (
      `Summarize this student's lab session in 3-4 sentences. Focus on what they explored, ` +
      `key concepts encountered, and one insight they likely gained.\n\n` +
      `Simulation: ${context.simulationId}\n` +
      `Session duration: ${elapsedTime.toFixed(0)} s\n` +
      `Questions asked:\n${questionLog || '(none yet)'}`
    )
  }

  const generate = useCallback(() => {
    if (isGenerating) return
    setGenerating(true)
    setStreaming('')
    setEntry(null)

    const prompt = buildPrompt()

    if (supportsStreaming && ai.answerWhyStreaming) {
      const run = async () => {
        let accumulated = ''
        let source: AISource = 'gemini'
        try {
          for await (const chunk of ai.answerWhyStreaming!(prompt, context, context.mode)) {
            if (chunk.delta) {
              accumulated += chunk.delta
              setStreaming((s) => s + chunk.delta)
            }
            if (chunk.done) {
              if (chunk.source === 'stub') source = 'offline'
              else if (chunk.source === 'gemini-cached') source = 'gemini-cached'
              else source = 'gemini'
            }
          }
          setEntry({ timestamp: Date.now(), summary: accumulated, source })
        } catch {
          setEntry({ timestamp: Date.now(), summary: 'Could not generate summary.', source: 'offline' })
        } finally {
          setStreaming('')
          setGenerating(false)
        }
      }
      run()
    } else {
      ai.answerWhy(prompt, context, context.mode)
        .then((explanation) => {
          setEntry({ timestamp: Date.now(), summary: explanation.body, source: 'stub' })
        })
        .catch(() => {
          setEntry({ timestamp: Date.now(), summary: 'Could not generate summary.', source: 'offline' })
        })
        .finally(() => setGenerating(false))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai, context, isGenerating, supportsStreaming, elapsedTime, conversationHistory.length])

  return (
    <div className="space-y-3">
      {/* Session stats */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-xl border border-surface-4/50 bg-surface-3/20">
          <p className="text-2xs text-text-muted">Session time</p>
          <p className="text-sm font-bold text-text-primary font-mono tabular-nums mt-0.5">
            {sessionStats.duration.toFixed(1)} s
          </p>
        </div>
        <div className="p-2.5 rounded-xl border border-surface-4/50 bg-surface-3/20">
          <p className="text-2xs text-text-muted">Questions asked</p>
          <p className="text-sm font-bold text-text-primary font-mono tabular-nums mt-0.5">
            {sessionStats.questions}
          </p>
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={generate}
        disabled={isGenerating}
        className={cn(
          'w-full flex items-center justify-center gap-2 py-2 rounded-lg border text-xs font-semibold transition-all duration-150',
          isGenerating
            ? 'bg-surface-3/40 border-surface-4/60 text-text-muted cursor-not-allowed'
            : 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20',
        )}
      >
        {isGenerating ? (
          <motion.div
            className="w-3.5 h-3.5 border-2 border-accent-cyan/40 border-t-accent-cyan rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        ) : (
          <Sparkles size={13} />
        )}
        {isGenerating ? 'Generating…' : 'Generate AI Summary'}
      </button>

      {/* Streaming preview */}
      <AnimatePresence>
        {streamingText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-3 rounded-xl border border-surface-4/50 bg-surface-3/15"
          >
            <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-wrap">
              {streamingText}
              <motion.span
                className="inline-block w-0.5 h-3 ml-0.5 bg-accent-cyan align-middle"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              />
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notebook entry */}
      <AnimatePresence>
        {entry && !streamingText && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border border-accent-cyan/25 bg-accent-cyan/5 overflow-hidden"
          >
            <div className="flex items-center gap-2 px-3 pt-2.5 pb-2 border-b border-accent-cyan/15">
              <BookOpen size={11} className="text-accent-cyan" />
              <span className="text-2xs font-semibold text-accent-cyan">Lab Summary</span>
              <span className="ml-auto text-2xs text-text-muted">
                {new Date(entry.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="p-3">
              <p className="text-xs text-text-secondary leading-relaxed">{entry.summary}</p>
            </div>
            <div className="px-3 pb-2 flex items-center justify-between">
              <span className="text-2xs text-text-muted">via {entry.source}</span>
              <button
                onClick={generate}
                className="flex items-center gap-1 text-2xs text-text-muted hover:text-text-secondary transition-colors"
              >
                <RefreshCw size={9} />
                Regenerate
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
