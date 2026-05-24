import { PanelSection, Slider, Toggle } from '@/shared/components/ui'
import { useRotationalStore } from '../store/rotationalStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { ModeGate } from '@/shared/components/scientific/ModeGate'

type GeometryOption = 'disk' | 'ring' | 'rod'

const GEOMETRIES: Array<{ id: GeometryOption; label: string }> = [
  { id: 'disk', label: 'Solid Disk' },
  { id: 'ring', label: 'Ring' },
  { id: 'rod',  label: 'Rod' },
]

export function ControlPanel() {
  const { params, updateParam, showTorqueArrow, showForceArrow, showVelocityTrail, toggleArrow } =
    useRotationalStore()
  const { timeScale, setTimeScale, showExperimentalNoise, toggleNoise } = useSettingsStore()

  return (
    <div className="space-y-4">
      {/* Geometry selector */}
      <PanelSection label="Object Geometry">
        <div className="flex gap-1.5">
          {GEOMETRIES.map((g) => (
            <button
              key={g.id}
              onClick={() => updateParam('geometry', g.id)}
              className={[
                'flex-1 py-1.5 rounded-lg text-xs font-medium transition-all',
                params.geometry === g.id
                  ? 'bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30'
                  : 'bg-surface-3 text-text-secondary border border-surface-4 hover:border-surface-3 hover:text-text-primary',
              ].join(' ')}
            >
              {g.label}
            </button>
          ))}
        </div>
      </PanelSection>

      {/* Physical parameters */}
      <PanelSection label="Physical Parameters">
        <div className="space-y-3">
          <Slider
            label="Mass"
            value={params.mass}
            min={0.1}
            max={10}
            step={0.1}
            unit="kg"
            color="#3b82f6"
            onChange={(v) => updateParam('mass', v)}
          />
          <Slider
            label="Radius"
            value={params.radius}
            min={0.1}
            max={2}
            step={0.05}
            unit="m"
            color="#8b5cf6"
            onChange={(v) => updateParam('radius', v)}
          />
        </div>
      </PanelSection>

      {/* Force parameters */}
      <PanelSection label="Applied Force">
        <div className="space-y-3">
          <Slider
            label="Force"
            value={params.appliedForce}
            min={-20}
            max={20}
            step={0.5}
            unit="N"
            color="#3b82f6"
            onChange={(v) => updateParam('appliedForce', v)}
          />
          <Slider
            label="Force Radius"
            value={params.forceRadius}
            min={0.05}
            max={params.radius}
            step={0.05}
            unit="m"
            color="#3b82f6"
            onChange={(v) => updateParam('forceRadius', Math.min(v, params.radius))}
          />
        </div>
      </PanelSection>

      {/* Friction — visible from AP mode */}
      <ModeGate from="ap">
        <PanelSection label="Friction">
          <Slider
            label="Friction Coefficient"
            value={params.frictionCoefficient}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => updateParam('frictionCoefficient', v)}
          />
        </PanelSection>
      </ModeGate>

      {/* Time control */}
      <PanelSection label="Time Scale">
        <Slider
          label="Speed"
          value={timeScale}
          min={0.1}
          max={5}
          step={0.1}
          unit="×"
          color="#10b981"
          onChange={setTimeScale}
        />
      </PanelSection>

      {/* Overlays */}
      <PanelSection label="Overlays">
        <div className="space-y-2">
          <Toggle
            checked={showForceArrow}
            onChange={() => toggleArrow('force')}
            label="Force vector"
          />
          <Toggle
            checked={showTorqueArrow}
            onChange={() => toggleArrow('torque')}
            label="Torque vector"
          />
          <Toggle
            checked={showVelocityTrail}
            onChange={() => toggleArrow('trail')}
            label="Motion trail"
          />
        </div>
      </PanelSection>

      {/* Engineering extras */}
      <ModeGate from="engineering">
        <PanelSection label="Engineering Options">
          <div className="space-y-2">
            <Toggle
              checked={showExperimentalNoise}
              onChange={() => {
                toggleNoise()
                updateParam('noiseAmplitude', showExperimentalNoise ? 0 : 0.3)
              }}
              label="Experimental noise"
            />
            <div className="pt-1">
              <p className="text-2xs text-text-muted mb-1.5">Integrator</p>
              <div className="flex gap-1">
                {(['rk4', 'euler'] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => useSettingsStore.getState().setIntegrator(key)}
                    className={[
                      'flex-1 py-1 rounded-lg text-2xs font-mono font-medium transition-all',
                      useSettingsStore.getState().integrator === key
                        ? 'bg-accent-amber/15 text-accent-amber border border-accent-amber/30'
                        : 'bg-surface-3 text-text-muted border border-surface-4 hover:text-text-secondary',
                    ].join(' ')}
                  >
                    {key.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </PanelSection>
      </ModeGate>
    </div>
  )
}
