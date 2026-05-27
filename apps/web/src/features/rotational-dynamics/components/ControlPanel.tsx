import { PanelSection, Slider, Toggle } from '@/shared/components/ui'
import { useRotationalStore } from '../store/rotationalStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { CHART_COLORS } from '@/shared/graphing/chartConfig'
import { ModeGate } from '@/shared/components/scientific/ModeGate'

type GeometryOption = 'disk' | 'ring' | 'rod'

const GEOMETRIES: Array<{ id: GeometryOption; label: string }> = [
  { id: 'disk', label: 'Solid Disk' },
  { id: 'ring', label: 'Ring' },
  { id: 'rod',  label: 'Rod' },
]

export function ControlPanel() {
  const {
    params, updateParam,
    showTorqueArrow, showForceArrow, showVelocityTrail, showAngularAccArc, showVelocityRing,
    toggleArrow,
  } = useRotationalStore()
  const { timeScale, setTimeScale, showExperimentalNoise, toggleNoise } = useSettingsStore()
  const integrator = useSettingsStore((s) => s.integrator)

  return (
    <div className="space-y-5">
      {/* Geometry selector */}
      <PanelSection label="Object Geometry">
        <div className="flex gap-1">
          {GEOMETRIES.map((g) => (
            <button
              key={g.id}
              onClick={() => updateParam('geometry', g.id)}
              className={[
                'flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
                params.geometry === g.id
                  ? 'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/25'
                  : 'bg-surface-3/40 text-text-muted border border-surface-4/60 hover:bg-surface-3/70 hover:text-text-secondary hover:border-surface-5/40',
              ].join(' ')}
            >
              {g.label}
            </button>
          ))}
        </div>
      </PanelSection>

      {/* Physical parameters */}
      <PanelSection label="Physical Parameters">
        <div className="space-y-4">
          <Slider
            label="Mass"
            value={params.mass}
            min={0.1}
            max={10}
            step={0.1}
            unit="kg"
            color={CHART_COLORS.force}
            onChange={(v) => updateParam('mass', v)}
          />
          <Slider
            label="Radius"
            value={params.radius}
            min={0.1}
            max={2}
            step={0.05}
            unit="m"
            color={CHART_COLORS.momentum}
            onChange={(v) => updateParam('radius', v)}
          />
        </div>
      </PanelSection>

      {/* Force parameters */}
      <PanelSection label="Applied Force">
        <div className="space-y-4">
          <Slider
            label="Force"
            value={params.appliedForce}
            min={-20}
            max={20}
            step={0.5}
            unit="N"
            color={CHART_COLORS.force}
            onChange={(v) => updateParam('appliedForce', v)}
          />
          <Slider
            label="Force Radius"
            value={params.forceRadius}
            min={0.05}
            max={params.radius}
            step={0.05}
            unit="m"
            color={CHART_COLORS.force}
            onChange={(v) => updateParam('forceRadius', Math.min(v, params.radius))}
          />
        </div>
      </PanelSection>

      <ModeGate from="ap">
        <PanelSection label="Friction">
          <Slider
            label="Friction Coefficient"
            value={params.frictionCoefficient}
            min={0}
            max={1}
            step={0.01}
            color={CHART_COLORS.angularAcc}
            onChange={(v) => updateParam('frictionCoefficient', v)}
          />
        </PanelSection>
      </ModeGate>

      <PanelSection label="Time Scale">
        <Slider
          label="Speed"
          value={timeScale}
          min={0.1}
          max={5}
          step={0.1}
          unit="×"
          color={CHART_COLORS.energy}
          onChange={setTimeScale}
        />
      </PanelSection>

      <PanelSection label="Overlays">
        <div className="space-y-2.5">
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
          <Toggle
            checked={showAngularAccArc}
            onChange={() => toggleArrow('alphaArc')}
            label="α acceleration arc"
          />
          <Toggle
            checked={showVelocityRing}
            onChange={() => toggleArrow('ring')}
            label="ω velocity ring"
          />
        </div>
      </PanelSection>

      <ModeGate from="engineering">
        <PanelSection label="Engineering Options">
          <div className="space-y-3">
            <Toggle
              checked={showExperimentalNoise}
              onChange={() => {
                toggleNoise()
                updateParam('noiseAmplitude', showExperimentalNoise ? 0 : 0.3)
              }}
              label="Experimental noise"
            />
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Integrator</p>
              <div className="flex gap-1">
                {(['rk4', 'euler'] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => useSettingsStore.getState().setIntegrator(key)}
                    className={[
                      'flex-1 py-1.5 rounded-lg text-2xs font-mono font-semibold transition-all duration-150',
                      integrator === key
                        ? 'bg-accent-amber/10 text-accent-amber border border-accent-amber/25'
                        : 'bg-surface-3/40 text-text-muted border border-surface-4/60 hover:text-text-secondary',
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
