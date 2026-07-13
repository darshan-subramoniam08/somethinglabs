import { useMemo } from 'react'
import { useRotationalStore } from '../store/rotationalStore'
import { EulerIntegrator, RK4Integrator } from '@/shared/simulation/Integrators'
import type { RotationalState } from '../engine/RotationalTypes'
import { cn } from '@/lib/cn'

const STEPS = 200
const DT    = 1 / 120

const MOMENT_OF_INERTIA: Record<string, (m: number, r: number) => number> = {
  disk: (m, r) => 0.5 * m * r * r,
  ring: (m, r) => m * r * r,
  rod:  (m, r) => (1 / 12) * m * (2 * r) ** 2,
}

function runComparison(params: ReturnType<typeof useRotationalStore.getState>['params']) {
  const { mass, radius, appliedForce, forceRadius, frictionCoefficient, geometry } = params
  const I = MOMENT_OF_INERTIA[geometry]?.(mass, radius) ?? 0.5 * mass * radius * radius

  const derivative = (state: RotationalState): RotationalState => {
    const appliedTorque = appliedForce * forceRadius
    const frictionTorque =
      Math.abs(state.omega) > 1e-6
        ? -Math.sign(state.omega) * frictionCoefficient * mass * 9.81 * radius
        : 0
    const netTorque = appliedTorque + frictionTorque
    const alpha = I > 0 ? netTorque / I : 0
    return { theta: state.omega, omega: alpha }
  }

  const init: RotationalState = { theta: 0, omega: 0 }

  let eulerState = { ...init }
  let rk4State   = { ...init }

  for (let i = 0; i < STEPS; i++) {
    eulerState = EulerIntegrator.step(eulerState, derivative, i * DT, DT)
    rk4State   = RK4Integrator.step(rk4State,   derivative, i * DT, DT)
  }

  // Analytical solution for constant torque, no friction: omega = (tau/I) * t
  const t           = STEPS * DT
  const appliedTau  = appliedForce * forceRadius
  const omegaExact  = frictionCoefficient < 0.001 ? (appliedTau / I) * t : null

  const rk4KE   = 0.5 * I * rk4State.omega ** 2
  const eulerKE = 0.5 * I * eulerState.omega ** 2

  return {
    euler:      eulerState.omega,
    rk4:        rk4State.omega,
    eulerKE,
    rk4KE,
    exact:      omegaExact,
    eulerDrift: omegaExact !== null ? Math.abs(eulerState.omega - omegaExact) : null,
    rk4Drift:   omegaExact !== null ? Math.abs(rk4State.omega  - omegaExact) : null,
    I,
    t,
  }
}

function Row({
  label,
  euler,
  rk4,
  unit,
  highlight,
}: {
  label: string
  euler: string
  rk4: string
  unit: string
  highlight?: boolean
}) {
  return (
    <div className={cn('grid grid-cols-3 gap-2 py-1.5 border-b border-surface-4/30 last:border-0 items-center', highlight && 'bg-accent-amber/5 rounded')}>
      <span className="text-2xs text-text-muted">{label}</span>
      <span className="text-2xs font-mono font-semibold tabular-nums text-accent-cyan text-center">
        {rk4}<span className="text-text-muted font-normal ml-0.5">{unit}</span>
      </span>
      <span className="text-2xs font-mono font-semibold tabular-nums text-accent-violet text-center">
        {euler}<span className="text-text-muted font-normal ml-0.5">{unit}</span>
      </span>
    </div>
  )
}

export function IntegratorComparisonPanel() {
  const params = useRotationalStore((s) => s.params)

  const result = useMemo(() => runComparison(params), [params])

  const f4  = (n: number) => n.toFixed(4)
  const fSci = (n: number) => n.toExponential(2)

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-2xs text-text-muted">
          {STEPS} steps · dt={DT.toFixed(4)} s · t={result.t.toFixed(2)} s
        </span>
        <span className="text-2xs text-text-muted">I = {f4(result.I)} kg·m²</span>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-3 gap-2 pb-1 border-b border-surface-4/50">
        <span className="text-2xs text-text-muted" />
        <span className="text-2xs font-semibold text-accent-cyan text-center">RK4</span>
        <span className="text-2xs font-semibold text-accent-violet text-center">Euler</span>
      </div>

      {/* Results */}
      <Row
        label="Final ω"
        rk4={f4(result.rk4)}
        euler={f4(result.euler)}
        unit="rad/s"
      />
      <Row
        label="Final KE"
        rk4={f4(result.rk4KE)}
        euler={f4(result.eulerKE)}
        unit="J"
      />

      {result.exact !== null && (
        <>
          <div className="py-1.5 border-b border-surface-4/30">
            <div className="flex justify-between items-center">
              <span className="text-2xs text-text-muted">Exact ω</span>
              <span className="text-2xs font-mono text-accent-green">{f4(result.exact)} rad/s</span>
            </div>
          </div>
          <Row
            label="Error |Δω|"
            rk4={result.rk4Drift !== null ? fSci(result.rk4Drift)    : '—'}
            euler={result.eulerDrift !== null ? fSci(result.eulerDrift) : '—'}
            unit=""
            highlight
          />
          {result.eulerDrift !== null && result.rk4Drift !== null && result.rk4Drift > 0 && (
            <p className="text-2xs text-text-muted text-center italic">
              Euler error / RK4 error ≈ {(result.eulerDrift / result.rk4Drift).toFixed(0)}×
            </p>
          )}
        </>
      )}

      {/* Note for friction case */}
      {result.exact === null && (
        <p className="text-2xs text-text-muted italic text-center">
          Exact solution unavailable with friction — showing numerical divergence only
        </p>
      )}

      <div className="flex gap-2 mt-1">
        <div className="flex items-center gap-1">
          <div className="w-2 h-0.5 rounded bg-accent-cyan" />
          <span className="text-2xs text-text-muted">RK4 (default)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-0.5 rounded bg-accent-violet" />
          <span className="text-2xs text-text-muted">Euler</span>
        </div>
      </div>
    </div>
  )
}
