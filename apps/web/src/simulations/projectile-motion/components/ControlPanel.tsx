import { Slider } from '@/shared/components/ui/Slider'
import { Toggle } from '@/shared/components/ui/Toggle'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useProjectileStore } from '../store/projectileStore'
import { PROJECTILE_PRESETS } from '../engine/ProjectileTypes'

const GRAVITY_PRESETS = [
  { label: 'Earth', g: 9.81 },
  { label: 'Moon',  g: 1.62 },
  { label: 'Mars',  g: 3.71 },
]

export function ProjectileControlPanel() {
  const { params, updateParam } = useProjectileStore()

  return (
    <div className="space-y-4">
      <Slider label="Launch angle" value={params.launchAngle} min={0} max={90} step={1} unit="°" color="#22d3ee" onChange={(v) => updateParam('launchAngle', v)} />
      <Slider label="Launch speed" value={params.launchSpeed} min={1} max={50} step={1} unit=" m/s" color="#f59e0b" onChange={(v) => updateParam('launchSpeed', v)} />

      {/* Gravity presets */}
      <div>
        <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Gravity</p>
        <div className="flex gap-1.5">
          {GRAVITY_PRESETS.map((gp) => (
            <button
              key={gp.label}
              onClick={() => updateParam('gravity', gp.g)}
              className={`flex-1 px-2 py-1.5 rounded-lg border text-2xs font-medium transition-all ${
                Math.abs(params.gravity - gp.g) < 0.01
                  ? 'bg-accent-cyan/12 border-accent-cyan/35 text-accent-cyan'
                  : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40'
              }`}
            >
              {gp.label}
            </button>
          ))}
        </div>
        <div className="mt-2">
          <Slider label="g" value={params.gravity} min={1} max={20} step={0.01} unit=" m/s²" color="#8b5cf6" onChange={(v) => updateParam('gravity', v)} />
        </div>
      </div>

      {/* AP: mass + air resistance */}
      <ModeGate from="ap">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <Slider label="Mass" value={params.mass} min={0.1} max={10} step={0.1} unit=" kg" color="#34d399" onChange={(v) => updateParam('mass', v)} />
          <Toggle label="Air resistance" checked={params.airResistance} onChange={() => updateParam('airResistance', !params.airResistance)} />
          {/* Ball presets */}
          <div>
            <p className="text-2xs text-text-muted mb-1.5">Object presets</p>
            <div className="flex gap-1.5">
              {PROJECTILE_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    updateParam('mass', p.mass)
                    updateParam('dragCoefficient', p.dragCoefficient)
                    updateParam('crossSectionArea', p.crossSectionArea)
                  }}
                  className="flex-1 px-1.5 py-1.5 rounded-lg border text-2xs font-medium bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40 transition-all"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </ModeGate>

      {/* Engineering: drag parameters */}
      <ModeGate from="engineering">
        <div className="space-y-3 border-t border-surface-4/40 pt-3">
          <Slider label="Drag coefficient Cd" value={params.dragCoefficient} min={0.01} max={1.0} step={0.01} color="#ef4444" onChange={(v) => updateParam('dragCoefficient', v)} />
          <Slider label="Air density ρ" value={params.airDensity} min={0.5} max={2.0} step={0.05} unit=" kg/m³" color="#22d3ee" onChange={(v) => updateParam('airDensity', v)} />
          <Slider label="Cross-section A" value={params.crossSectionArea} min={0.001} max={0.1} step={0.001} unit=" m²" color="#8b5cf6" onChange={(v) => updateParam('crossSectionArea', v)} />
        </div>
      </ModeGate>
    </div>
  )
}
