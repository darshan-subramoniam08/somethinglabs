import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, ChevronRight, CheckCircle, Circle, Trophy } from 'lucide-react'
import { useEducationalStore } from '@/stores/educationalStore'
import { useUIStore } from '@/stores/uiStore'
import { ROTATIONAL_CHALLENGES } from '../ai/RotationalChallenges'
import type { ExperimentChallenge } from '@/types/ai'
import type { SimulationMode } from '@/types/simulation'
import { cn } from '@/lib/cn'

const PHASE_LABELS: Record<string, string> = {
  intro:      'Introduction',
  predict:    'Predict',
  experiment: 'Experiment',
  observe:    'Observe',
  reflect:    'Reflect',
  complete:   'Complete',
}

function ProgressDots({ phase }: { phase: string }) {
  const phases = ['intro', 'predict', 'experiment', 'observe', 'reflect']
  const currentIdx = phases.indexOf(phase)

  return (
    <div className="flex items-center gap-1.5">
      {phases.map((p, i) => (
        <div
          key={p}
          className={cn(
            'h-1 rounded-full transition-all duration-300',
            i < currentIdx
              ? 'w-3 bg-accent-cyan'
              : i === currentIdx
              ? 'w-4 bg-accent-cyan'
              : 'w-2 bg-surface-5/40',
          )}
        />
      ))}
    </div>
  )
}

interface ChallengeCardProps {
  challenge: ExperimentChallenge
  onStart: () => void
  isCompleted: boolean
}

function ChallengeCard({ challenge, onStart, isCompleted }: ChallengeCardProps) {
  return (
    <button
      onClick={onStart}
      className={cn(
        'w-full text-left p-3 rounded-xl border transition-all duration-150',
        isCompleted
          ? 'border-accent-green/30 bg-accent-green/5 hover:bg-accent-green/8'
          : 'border-surface-4/60 bg-surface-3/20 hover:bg-surface-3/40 hover:border-surface-5/40',
      )}
    >
      <div className="flex items-start gap-2.5">
        <div className={cn(
          'shrink-0 mt-0.5 w-4 h-4 rounded-full flex items-center justify-center',
          isCompleted ? 'text-accent-green' : 'text-text-muted',
        )}>
          {isCompleted
            ? <CheckCircle size={14} />
            : <Circle size={14} />
          }
        </div>
        <div className="min-w-0">
          <p className={cn(
            'text-xs font-semibold leading-snug',
            isCompleted ? 'text-accent-green' : 'text-text-primary',
          )}>
            {challenge.title}
          </p>
          <p className="text-2xs text-text-muted mt-0.5 leading-relaxed line-clamp-2">
            {challenge.intro.slice(0, 80)}…
          </p>
        </div>
        <ChevronRight size={12} className="text-text-muted shrink-0 mt-1" />
      </div>
    </button>
  )
}

interface ActiveChallengeViewProps {
  challenge: ExperimentChallenge
  mode: SimulationMode
  onClose: () => void
}

function ActiveChallengeView({ challenge, mode, onClose }: ActiveChallengeViewProps) {
  const {
    challengePhase,
    setChallengePhase,
    userPrediction,
    userPredictionIndex,
    setUserPrediction,
    setUserPredictionIndex,
    markChallengeComplete,
  } = useEducationalStore()

  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [obsChecked, setObsChecked] = useState<boolean[]>(
    challenge.observationPrompts.map(() => false)
  )

  const handlePredictSubmit = () => {
    if (selectedOption === null) return
    setUserPrediction(challenge.predictionOptions[selectedOption])
    setUserPredictionIndex(selectedOption)
    setChallengePhase('experiment')
  }

  const handleObserveComplete = () => {
    if (obsChecked.every(Boolean)) setChallengePhase('reflect')
  }

  const handleComplete = () => {
    markChallengeComplete(challenge.id)
    setChallengePhase('complete')
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-text-primary leading-snug">{challenge.title}</p>
          <ProgressDots phase={challengePhase} />
        </div>
        <button
          onClick={onClose}
          className="text-2xs text-text-muted hover:text-text-secondary transition-colors shrink-0 mt-0.5"
        >
          ✕ Exit
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={challengePhase}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.18 }}
        >
          {/* INTRO */}
          {challengePhase === 'intro' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-surface-3/30 border border-surface-4/50">
                <p className="text-xs text-text-secondary leading-relaxed">{challenge.intro}</p>
              </div>
              <button
                onClick={() => setChallengePhase('predict')}
                className="w-full py-2 rounded-xl text-xs font-semibold text-surface-0 bg-accent-cyan/90 hover:bg-accent-cyan transition-colors"
              >
                Start Investigation →
              </button>
            </div>
          )}

          {/* PREDICT */}
          {challengePhase === 'predict' && (
            <div className="space-y-3">
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent-cyan">
                {PHASE_LABELS.predict}
              </p>
              <p className="text-xs text-text-secondary leading-relaxed">
                {challenge.predictionPrompt}
              </p>
              <div className="space-y-1.5">
                {challenge.predictionOptions.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedOption(i)}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-xs transition-all duration-150 border',
                      selectedOption === i
                        ? 'bg-accent-blue/10 border-accent-blue/30 text-text-primary'
                        : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:bg-surface-3/50',
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                onClick={handlePredictSubmit}
                disabled={selectedOption === null}
                className={cn(
                  'w-full py-2 rounded-xl text-xs font-semibold transition-colors',
                  selectedOption !== null
                    ? 'bg-accent-cyan/90 text-surface-0 hover:bg-accent-cyan'
                    : 'bg-surface-3/50 text-text-muted cursor-not-allowed',
                )}
              >
                Lock in prediction →
              </button>
            </div>
          )}

          {/* EXPERIMENT */}
          {challengePhase === 'experiment' && (
            <div className="space-y-3">
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent-amber">
                {PHASE_LABELS.experiment}
              </p>
              {userPrediction && (
                <div className="p-2.5 rounded-lg bg-surface-3/40 border border-surface-4/50">
                  <p className="text-2xs text-text-muted mb-0.5">Your prediction:</p>
                  <p className="text-xs text-text-secondary italic">"{userPrediction}"</p>
                </div>
              )}
              <p className="text-xs text-text-secondary leading-relaxed">
                Now run the experiment. Set up the parameters as described and observe what happens.
                Use the graphs and measurement panel to track changes.
              </p>
              <button
                onClick={() => setChallengePhase('observe')}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-accent-amber/10 border border-accent-amber/30 text-accent-amber hover:bg-accent-amber/20 transition-colors"
              >
                I've run it → Observe
              </button>
            </div>
          )}

          {/* OBSERVE */}
          {challengePhase === 'observe' && (
            <div className="space-y-3">
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent-blue">
                {PHASE_LABELS.observe}
              </p>
              <p className="text-2xs text-text-muted">Check off each observation you can confirm:</p>
              <div className="space-y-2">
                {challenge.observationPrompts.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const next = [...obsChecked]
                      next[i] = !next[i]
                      setObsChecked(next)
                    }}
                    className={cn(
                      'w-full text-left flex items-start gap-2.5 px-3 py-2 rounded-lg border text-xs transition-all duration-150',
                      obsChecked[i]
                        ? 'bg-accent-blue/8 border-accent-blue/25 text-text-primary'
                        : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:bg-surface-3/50',
                    )}
                  >
                    <div className={cn(
                      'shrink-0 mt-px w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors',
                      obsChecked[i] ? 'bg-accent-blue border-accent-blue' : 'border-surface-5/40',
                    )}>
                      {obsChecked[i] && <span className="text-surface-0 text-[8px] font-bold">✓</span>}
                    </div>
                    {prompt}
                  </button>
                ))}
              </div>
              <button
                onClick={handleObserveComplete}
                disabled={!obsChecked.every(Boolean)}
                className={cn(
                  'w-full py-2 rounded-xl text-xs font-semibold transition-colors',
                  obsChecked.every(Boolean)
                    ? 'bg-accent-blue/90 text-surface-0 hover:bg-accent-blue'
                    : 'bg-surface-3/50 text-text-muted cursor-not-allowed',
                )}
              >
                Observations complete →
              </button>
            </div>
          )}

          {/* REFLECT */}
          {challengePhase === 'reflect' && (
            <div className="space-y-3">
              <p className="text-2xs font-bold uppercase tracking-[0.1em] text-accent-violet">
                {PHASE_LABELS.reflect}
              </p>

              {/* Prediction outcome */}
              {userPredictionIndex !== null && (
                <div className={cn(
                  'p-3 rounded-xl border',
                  userPredictionIndex === challenge.predictionCorrectIndex
                    ? 'bg-accent-green/5 border-accent-green/25'
                    : 'bg-accent-amber/5 border-accent-amber/25',
                )}>
                  {userPredictionIndex === challenge.predictionCorrectIndex ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle size={13} className="text-accent-green shrink-0" />
                      <p className="text-xs font-semibold text-accent-green">Your prediction was correct!</p>
                    </div>
                  ) : (
                    <>
                      <p className="text-2xs font-bold text-accent-amber uppercase tracking-wide mb-1.5">
                        Prediction check
                      </p>
                      <p className="text-2xs text-text-muted">You predicted:</p>
                      <p className="text-xs text-text-secondary italic mb-2">
                        "{challenge.predictionOptions[userPredictionIndex]}"
                      </p>
                      <p className="text-2xs text-text-muted">Correct answer:</p>
                      <p className="text-xs text-text-primary font-medium">
                        "{challenge.predictionOptions[challenge.predictionCorrectIndex]}"
                      </p>
                    </>
                  )}
                </div>
              )}

              <p className="text-xs text-text-secondary leading-relaxed">
                {challenge.reflectionPrompt}
              </p>

              {/* AI explanation */}
              {challenge.aiExplanation[mode] && (
                <div className="p-3 rounded-xl bg-accent-cyan/5 border border-accent-cyan/20">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <div className="w-1 h-1 rounded-full bg-accent-cyan" />
                    <p className="text-2xs font-bold text-accent-cyan uppercase tracking-wide">AI Insight</p>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {challenge.aiExplanation[mode]}
                  </p>
                </div>
              )}
              <button
                onClick={handleComplete}
                className="w-full py-2 rounded-xl text-xs font-semibold bg-accent-green/10 border border-accent-green/30 text-accent-green hover:bg-accent-green/20 transition-colors"
              >
                Complete investigation ✓
              </button>
            </div>
          )}

          {/* COMPLETE */}
          {challengePhase === 'complete' && (
            <div className="flex flex-col items-center gap-3 py-3">
              <Trophy size={28} className="text-accent-amber" />
              <p className="text-sm font-bold text-text-primary text-center">Investigation Complete!</p>
              <p className="text-xs text-text-muted text-center leading-relaxed">
                You've completed "{challenge.title}". Choose another investigation to continue.
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-accent-cyan/10 border border-accent-cyan/25 text-accent-cyan hover:bg-accent-cyan/20 transition-colors"
              >
                Back to challenges
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function GuidedExperimentPanel() {
  const { activeChallenge, setActiveChallenge, completedChallengeIds } = useEducationalStore()
  const mode = useUIStore((s) => s.mode)

  // Filter challenges relevant to current mode
  const availableChallenges = ROTATIONAL_CHALLENGES.filter((c) =>
    c.modes.includes(mode) || c.modes.includes('beginner')
  )

  if (activeChallenge) {
    return (
      <ActiveChallengeView
        challenge={activeChallenge}
        mode={mode}
        onClose={() => setActiveChallenge(null)}
      />
    )
  }

  return (
    <div className="space-y-3">
      {/* Intro */}
      <div className="flex items-center gap-2">
        <FlaskConical size={13} className="text-accent-cyan" />
        <p className="text-2xs text-text-muted">
          Structured scientific investigations with guided prediction and reflection.
        </p>
      </div>

      {/* Challenge list */}
      <div className="space-y-2">
        {availableChallenges.length === 0 ? (
          <p className="text-2xs text-text-muted text-center py-3">
            Switch to a different mode to unlock investigations.
          </p>
        ) : (
          availableChallenges.map((challenge) => (
            <ChallengeCard
              key={challenge.id}
              challenge={challenge}
              onStart={() => setActiveChallenge(challenge)}
              isCompleted={completedChallengeIds.includes(challenge.id)}
            />
          ))
        )}
      </div>

      {completedChallengeIds.length > 0 && (
        <p className="text-2xs text-text-muted text-center pt-1">
          {completedChallengeIds.length}/{ROTATIONAL_CHALLENGES.length} investigations completed
        </p>
      )}
    </div>
  )
}
