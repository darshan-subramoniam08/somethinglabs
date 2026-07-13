import { Slider } from '@/shared/components/ui/Slider'
import { Toggle } from '@/shared/components/ui/Toggle'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDiffusionStore } from '../store/diffusionStore'
import { useSimulationStore } from '@/stores/simulationStore'
import { cn } from '@/lib/cn'

const PERMEABILITY_PRESETS = [
  { label: 'Impermeable',     solute: 0,   solvent: 0 },
  { label: 'Semi-permeable',  solute: 0,   solvent: 1 },
  { label: 'Fully permeable', solute: 1,   solvent: 1 },
]

function ParticleBtn({
  label,
  onClick,
  disabled,
  variant,
}: {
  label: string
  onClick: () => void
  disabled: boolean
  variant: 'add' | 'remove'
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex-1 text-center px-2 py-1.5 rounded-lg border text-2xs font-medium transition-all duration-150',
        disabled
          ? 'bg-surface-3/20 border-surface-4/40 text-text-muted cursor-not-allowed opacity-50'
          : variant === 'add'
          ? 'bg-accent-green/10 border-accent-green/30 text-accent-green hover:bg-accent-green/18 cursor-pointer'
          : 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/18 cursor-pointer',
      )}
    >
      {label}
    </button>
  )
}

export function DiffusionControlPanel() {
  const {
    params, updateParam,
    toggleOverlay, showHeatmap, showFluxArrows, showVelocity,
    addParticles, removeParticles,
  } = useDiffusionStore()

  const status    = useSimulationStore((s) => s.status)
  const isPlaying = status === 'playing'
  const isIdle    = status === 'idle'

  return (
    <div className="space-y-4">

      {/* Speed */}
      <div>
        <Slider
          label="Particle speed"
          value={params.speedScale}
          min={0.1}
          max={3.0}
          step={0.05}
          color="#22d3ee"
          onChange={(v) => updateParam('speedScale', v)}
        />
        <div className="flex justify-between mt-0.5 px-0.5">
          <span className="text-2xs text-text-muted">step-by-step</span>
          <span className="text-2xs text-text-muted">fast</span>
        </div>
      </div>

      {/* Membrane permeability presets */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">
          Membrane
        </p>
        <div className="flex flex-col gap-1.5">
          {PERMEABILITY_PRESETS.map((preset) => {
            const active =
              params.solutePermeability === preset.solute &&
              params.solventPermeability === preset.solvent
            return (
              <button
                key={preset.label}
                onClick={() => {
                  updateParam('solutePermeability',  preset.solute)
                  updateParam('solventPermeability', preset.solvent)
                }}
                className={cn(
                  'w-full text-left px-3 py-1.5 rounded-lg border text-2xs font-medium transition-all duration-150',
                  active
                    ? 'bg-accent-violet/12 border-accent-violet/35 text-accent-violet'
                    : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40',
                )}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Particle controls */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">
          Particles
        </p>

        {/* Left side — solute */}
        <p className="text-2xs text-text-muted mb-1">Left — solute</p>
        <div className="flex gap-1.5 mb-2">
          <ParticleBtn
            label="+ 5"
            onClick={() => addParticles('left', 'solute', 5)}
            disabled={!isPlaying}
            variant="add"
          />
          <ParticleBtn
            label="− 5"
            onClick={() => removeParticles('left', 'solute', 5)}
            disabled={!isPlaying}
            variant="remove"
          />
        </div>

        {/* Right side — solute (crosses from left) */}
        <p className="text-2xs text-text-muted mb-1">Right — solute</p>
        <div className="flex gap-1.5 mb-2">
          <ParticleBtn
            label="+ 5"
            onClick={() => addParticles('right', 'solute', 5)}
            disabled={!isPlaying}
            variant="add"
          />
          <ParticleBtn
            label="− 5"
            onClick={() => removeParticles('right', 'solute', 5)}
            disabled={!isPlaying}
            variant="remove"
          />
        </div>

        {/* Solvent — both sides */}
        <p className="text-2xs text-text-muted mb-1">Solvent (both sides)</p>
        <div className="flex gap-1.5">
          <ParticleBtn
            label="+ 5"
            onClick={() => { addParticles('left', 'solvent', 5); addParticles('right', 'solvent', 5) }}
            disabled={!isPlaying}
            variant="add"
          />
          <ParticleBtn
            label="− 5"
            onClick={() => { removeParticles('left', 'solvent', 5); removeParticles('right', 'solvent', 5) }}
            disabled={!isPlaying}
            variant="remove"
          />
        </div>

        {!isPlaying && (
          <p className="text-2xs text-text-muted mt-1.5 italic">
            {isIdle ? 'Press Play to add or remove particles' : 'Resume to adjust particles'}
          </p>
        )}
      </div>

      {/* Initial count — only editable before simulation starts */}
      <div className="border-t border-surface-4/40 pt-3">
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">
          Starting count {!isIdle && <span className="font-normal normal-case">(reset to apply)</span>}
        </p>
        <div className="space-y-2 opacity-75">
          <Slider
            label="Initial solute"
            value={params.particleCount}
            min={1}
            max={30}
            step={1}
            color="#f59e0b"
            onChange={(v) => updateParam('particleCount', v)}
          />
          <Slider
            label="Initial solvent / side"
            value={params.solventCount}
            min={1}
            max={30}
            step={1}
            color="#22d3ee"
            onChange={(v) => updateParam('solventCount', v)}
          />
        </div>
      </div>

      {/* Temperature */}
      <Slider
        label="Temperature"
        value={params.temperature}
        min={250}
        max={400}
        step={5}
        unit=" K"
        color="#f59e0b"
        onChange={(v) => updateParam('temperature', v)}
      />

      {/* AP/Engineering: fine-grained permeability */}
      <ModeGate from="ap">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <Slider
            label="Solute permeability"
            value={params.solutePermeability}
            min={0}
            max={1}
            step={0.05}
            color="#f59e0b"
            onChange={(v) => updateParam('solutePermeability', v)}
          />
          <Slider
            label="Solvent permeability"
            value={params.solventPermeability}
            min={0}
            max={1}
            step={0.05}
            color="#22d3ee"
            onChange={(v) => updateParam('solventPermeability', v)}
          />
        </div>
      </ModeGate>

      {/* Engineering: collisions + viscosity */}
      <ModeGate from="engineering">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <Toggle
            label="Particle–particle collisions"
            checked={params.enableCollisions}
            onChange={() => updateParam('enableCollisions', !params.enableCollisions)}
          />
          <Slider
            label="Viscosity (×10⁻³ Pa·s)"
            value={params.viscosity * 1000}
            min={0.5}
            max={5}
            step={0.1}
            color="#8b5cf6"
            onChange={(v) => updateParam('viscosity', v / 1000)}
          />
        </div>
      </ModeGate>

      {/* Overlays */}
      <div className="border-t border-surface-4/40 pt-3 space-y-1.5">
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">
          Overlays
        </p>
        <Toggle label="Concentration heatmap" checked={showHeatmap}    onChange={() => toggleOverlay('heatmap')}     />
        <ModeGate from="ap">
          <Toggle label="Flux arrows"          checked={showFluxArrows} onChange={() => toggleOverlay('flux-arrows')} />
        </ModeGate>
        <ModeGate from="engineering">
          <Toggle label="Velocity vectors"     checked={showVelocity}   onChange={() => toggleOverlay('velocity')}    />
        </ModeGate>
      </div>
    </div>
  )
}
