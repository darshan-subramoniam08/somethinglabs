import { Slider } from '@/shared/components/ui/Slider'
import { Toggle } from '@/shared/components/ui/Toggle'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useDiffusionStore } from '../store/diffusionStore'
import { cn } from '@/lib/cn'

const PERMEABILITY_PRESETS = [
  { label: 'Impermeable',     solute: 0,   solvent: 0 },
  { label: 'Semi-permeable',  solute: 0,   solvent: 1 },
  { label: 'Fully permeable', solute: 1,   solvent: 1 },
]

export function DiffusionControlPanel() {
  const { params, updateParam, toggleOverlay, showHeatmap, showFluxArrows, showVelocity } =
    useDiffusionStore()

  return (
    <div className="space-y-4">
      {/* Membrane permeability */}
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

      {/* Engineering: collisions + particle params */}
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
