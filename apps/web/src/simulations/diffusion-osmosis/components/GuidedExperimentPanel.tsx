import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { useEducationalStore } from '@/stores/educationalStore'
import { useUIStore } from '@/stores/uiStore'
import { DIFFUSION_CHALLENGES } from '../ai/DiffusionChallenges'
import type { ExperimentChallenge } from '@/types/ai'
import type { SimulationMode } from '@/types/simulation'
import { cn } from '@/lib/cn'

function ChallengeCard({
  challenge,
  onStart,
  isCompleted,
}: {
  challenge: ExperimentChallenge
  onStart: () => void
  isCompleted: boolean
}) {
  return (
    <button
      onClick={onStart}
      className={cn(
        'w-full text-left p-3 rounded-xl border transition-all duration-150',
        isCompleted
          ? 'bg-accent-green/5 border-accent-green/20'
          : 'bg-surface-3/30 border-surface-4/60 hover:border-surface-5/40 hover:bg-surface-3/60',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-text-primary leading-snug">{challenge.title}</p>
        <ChevronRight size={12} className="text-text-muted shrink-0 mt-0.5" />
      </div>
      <p className="text-2xs text-text-muted leading-relaxed mt-1 line-clamp-2">{challenge.intro}</p>
    </button>
  )
}

export function DiffusionGuidedExperimentPanel() {
  const mode               = useUIStore((s) => s.mode)
  const { activeChallenge, setActiveChallenge, challengePhase, setChallengePhase,
          userPrediction,  setUserPrediction, userPredictionIndex, setUserPredictionIndex,
          completedChallengeIds, markChallengeComplete } = useEducationalStore()

  const [selectedOption, setSelectedOption] = useState<number | null>(null)

  const compatible = DIFFUSION_CHALLENGES.filter((c) =>
    c.modes.includes(mode as SimulationMode)
  )

  if (!activeChallenge) {
    return (
      <div className="space-y-2">
        <p className="text-2xs text-text-muted leading-relaxed">
          Choose an investigation to follow a guided experiment workflow.
        </p>
        {compatible.map((c) => (
          <ChallengeCard
            key={c.id}
            challenge={c}
            onStart={() => setActiveChallenge(c)}
            isCompleted={completedChallengeIds.includes(c.id)}
          />
        ))}
      </div>
    )
  }

  const challenge = activeChallenge

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-text-primary leading-snug">{challenge.title}</p>
        <button
          onClick={() => setActiveChallenge(null)}
          className="text-2xs text-text-muted hover:text-text-secondary"
        >
          ×
        </button>
      </div>

      {challengePhase === 'intro' && (
        <div className="space-y-3">
          <p className="text-2xs text-text-secondary leading-relaxed">{challenge.intro}</p>
          <button
            onClick={() => setChallengePhase('predict')}
            className="w-full text-xs font-semibold py-2 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20 transition-all"
          >
            Make a prediction
          </button>
        </div>
      )}

      {challengePhase === 'predict' && (
        <div className="space-y-3">
          <p className="text-2xs text-text-secondary leading-relaxed">{challenge.predictionPrompt}</p>
          <div className="flex flex-col gap-1.5">
            {challenge.predictionOptions.map((opt, i) => (
              <button
                key={i}
                onClick={() => setSelectedOption(i)}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-lg border text-2xs transition-all',
                  selectedOption === i
                    ? 'bg-accent-cyan/10 border-accent-cyan/35 text-accent-cyan'
                    : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40',
                )}
              >
                {opt}
              </button>
            ))}
          </div>
          {selectedOption !== null && (
            <button
              onClick={() => {
                setUserPrediction(challenge.predictionOptions[selectedOption])
                setUserPredictionIndex(selectedOption)
                setSelectedOption(null)
                setChallengePhase('experiment')
              }}
              className="w-full text-xs font-semibold py-2 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20 transition-all"
            >
              Lock in prediction →
            </button>
          )}
        </div>
      )}

      {challengePhase === 'experiment' && (
        <div className="space-y-3">
          <div className="p-2 rounded-lg bg-surface-3/30 border border-surface-4/50">
            <p className="text-2xs text-text-muted">Your prediction:</p>
            <p className="text-xs text-text-secondary italic mt-0.5">"{userPrediction}"</p>
          </div>
          <p className="text-2xs text-text-muted">Run the simulation and observe. When ready:</p>
          <button
            onClick={() => setChallengePhase('observe')}
            className="w-full text-xs font-semibold py-2 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20 transition-all"
          >
            I've observed the results →
          </button>
        </div>
      )}

      {challengePhase === 'observe' && (
        <div className="space-y-3">
          <div className="space-y-2">
            {challenge.observationPrompts.map((prompt, i) => (
              <p key={i} className="text-2xs text-text-secondary leading-relaxed">
                {i + 1}. {prompt}
              </p>
            ))}
          </div>
          <button
            onClick={() => setChallengePhase('reflect')}
            className="w-full text-xs font-semibold py-2 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/20 transition-all"
          >
            Ready to reflect →
          </button>
        </div>
      )}

      {challengePhase === 'reflect' && (
        <div className="space-y-3">
          <p className="text-2xs text-text-secondary leading-relaxed">{challenge.reflectionPrompt}</p>

          {userPredictionIndex !== null && (
            <div
              className={cn(
                'p-3 rounded-xl border',
                userPredictionIndex === challenge.predictionCorrectIndex
                  ? 'bg-accent-green/5 border-accent-green/25'
                  : 'bg-accent-amber/5 border-accent-amber/25',
              )}
            >
              {userPredictionIndex === challenge.predictionCorrectIndex ? (
                <p className="text-xs font-semibold text-accent-green">Your prediction was correct!</p>
              ) : (
                <>
                  <p className="text-2xs text-text-muted">Correct answer:</p>
                  <p className="text-xs font-medium text-text-primary mt-0.5">
                    "{challenge.predictionOptions[challenge.predictionCorrectIndex]}"
                  </p>
                </>
              )}
            </div>
          )}

          {challenge.aiExplanation[mode as SimulationMode] && (
            <p className="text-2xs text-text-muted leading-relaxed">
              {challenge.aiExplanation[mode as SimulationMode]}
            </p>
          )}

          <button
            onClick={() => {
              markChallengeComplete(challenge.id)
              setChallengePhase('complete')
            }}
            className="w-full text-xs font-semibold py-2 rounded-lg bg-accent-green/10 border border-accent-green/30 text-accent-green hover:bg-accent-green/20 transition-all"
          >
            Complete investigation
          </button>
        </div>
      )}

      {challengePhase === 'complete' && (
        <div className="text-center py-4 space-y-2">
          <p className="text-sm">🎉</p>
          <p className="text-xs font-semibold text-accent-green">Investigation complete!</p>
          <button
            onClick={() => setActiveChallenge(null)}
            className="text-2xs text-text-muted hover:text-text-secondary"
          >
            Back to investigations
          </button>
        </div>
      )}
    </div>
  )
}
