import { useState } from 'react'
import { ChevronRight, Printer } from 'lucide-react'
import { useEducationalStore } from '@/stores/educationalStore'
import { useUIStore } from '@/stores/uiStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'
import type { ExperimentChallenge } from '@/types/ai'
import type { SimulationMode } from '@/types/simulation'
import { cn } from '@/lib/cn'

// Opens a clean, print-styled worksheet for a guided experiment in a new tab.
function exportWorksheet(challenge: ExperimentChallenge, simTitle: string) {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const blanks = '<div style="border-bottom:1px solid #999;height:1.6em;margin:0.5em 0"></div>'
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(simTitle)} — ${esc(challenge.title)}</title>
<style>
  @media print { .noprint { display:none } body { margin:0 } }
  body { font-family: Georgia, 'Times New Roman', serif; color:#111; max-width:720px; margin:2rem auto; padding:0 1.5rem; line-height:1.5 }
  h1 { font-size:1.4rem; margin-bottom:0.2rem }
  h2 { font-size:1rem; margin-top:1.6rem; border-bottom:2px solid #333; padding-bottom:0.2rem }
  .sub { color:#555; font-style:italic; margin-top:0 }
  ol, ul { padding-left:1.4rem }
  li { margin:0.4rem 0 }
  .check { list-style:none; padding-left:0 }
  .check li:before { content:'☐  '; }
  .name { display:flex; gap:2rem; margin-bottom:1.2rem; color:#555 }
  .name > div { flex:1; border-bottom:1px solid #999; padding-bottom:0.2rem }
  footer { margin-top:2.5rem; padding-top:0.6rem; border-top:1px solid #ccc; color:#777; font-size:0.8rem }
  button { font-family:sans-serif; padding:0.5rem 1rem; cursor:pointer }
</style></head><body>
  <button class="noprint" onclick="window.print()">Print / Save as PDF</button>
  <h1>${esc(challenge.title)}</h1>
  <p class="sub">${esc(simTitle)} · Guided Investigation</p>
  <div class="name"><div>Name:</div><div>Date:</div><div>Class:</div></div>

  <h2>Background</h2>
  <p>${esc(challenge.intro)}</p>

  <h2>Prediction</h2>
  <p>${esc(challenge.predictionPrompt)}</p>
  ${blanks}${blanks}

  <h2>Observations</h2>
  <ul class="check">${challenge.observationPrompts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>

  <h2>Reflection</h2>
  <p>${esc(challenge.reflectionPrompt)}</p>
  ${blanks}${blanks}${blanks}

  <footer>Simulation: ${esc(simTitle)} · Continuum Platform · Open the "${esc(challenge.title)}" investigation to run it interactively.</footer>
</body></html>`
  const w = window.open('', '_blank')
  if (w) { w.document.write(html); w.document.close() }
}

function currentSimTitle(): string {
  const id = useSimulationStore.getState().activeSimulationId
  return (id && pluginRegistry.has(id) && pluginRegistry.get(id).metadata.title) || 'Simulation'
}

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

// Generic guided-experiment workflow driven by a challenge list.
// Each simulation passes its own challenges; the prediction/observe/reflect
// state lives in the shared educationalStore.
export function GuidedExperimentPanel({ challenges }: { challenges: ExperimentChallenge[] }) {
  const mode = useUIStore((s) => s.mode)
  const { activeChallenge, setActiveChallenge, challengePhase, setChallengePhase,
          userPrediction,  setUserPrediction, userPredictionIndex, setUserPredictionIndex,
          completedChallengeIds, markChallengeComplete } = useEducationalStore()

  const [selectedOption, setSelectedOption] = useState<number | null>(null)

  const compatible = challenges.filter((c) => c.modes.includes(mode as SimulationMode))

  if (!activeChallenge) {
    return (
      <div className="space-y-2">
        <p className="text-2xs text-text-muted leading-relaxed">
          Choose an investigation to follow a guided experiment workflow.
        </p>
        {compatible.map((c) => (
          <div key={c.id} className="flex items-stretch gap-1.5">
            <div className="flex-1">
              <ChallengeCard
                challenge={c}
                onStart={() => setActiveChallenge(c)}
                isCompleted={completedChallengeIds.includes(c.id)}
              />
            </div>
            <button
              onClick={() => exportWorksheet(c, currentSimTitle())}
              title="Export printable worksheet"
              className="shrink-0 px-2 rounded-lg border border-surface-4/60 bg-surface-3/30 text-text-muted hover:text-accent-cyan hover:border-accent-cyan/30 transition-all"
            >
              <Printer size={13} />
            </button>
          </div>
        ))}
      </div>
    )
  }

  const challenge = activeChallenge

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold text-text-primary leading-snug">{challenge.title}</p>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => exportWorksheet(challenge, currentSimTitle())}
            title="Export printable worksheet"
            className="text-text-muted hover:text-accent-cyan transition-colors"
          >
            <Printer size={12} />
          </button>
          <button
            onClick={() => setActiveChallenge(null)}
            className="text-2xs text-text-muted hover:text-text-secondary"
          >
            ×
          </button>
        </div>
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
