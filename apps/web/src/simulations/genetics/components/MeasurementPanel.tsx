import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useGeneticsStore } from '../store/geneticsStore'

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="p-2.5 rounded-xl border border-surface-4/50 bg-surface-3/20">
      <p className="text-2xs text-text-muted">{label}</p>
      <p className="text-sm font-bold font-mono tabular-nums mt-0.5" style={{ color }}>{value}</p>
    </div>
  )
}

// Which HW assumption is being violated, given the params.
function violations(params: ReturnType<typeof useGeneticsStore.getState>['params']): string[] {
  const v: string[] = []
  if (params.fitnessAA !== 1 || params.fitnessAa !== 1 || params.fitnessaa !== 1) v.push('selection (unequal fitness)')
  if (params.mutationRate > 0) v.push('mutation')
  if (params.migrationRate > 0) v.push('migration (gene flow)')
  if (params.populationSize < 100000) v.push('finite population (genetic drift)')
  return v
}

export function GeneticsMeasurementPanel() {
  const params = useGeneticsStore((s) => s.params)
  const state = useGeneticsStore((s) => s.physicsState)

  if (params.subMode === 'punnett') {
    const p = state?.punnett
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Grid cells" value={String(p?.totalCells ?? 0)} color="#22d3ee" />
          <Stat label="Cross" value={params.crossType === 'dihybrid' ? 'Dihybrid' : 'Monohybrid'} color="#8b5cf6" />
        </div>
        {p && (
          <div className="space-y-1.5 border-t border-surface-4/40 pt-2.5">
            <p className="text-2xs text-text-muted">Genotype ratio</p>
            <p className="text-xs font-mono text-text-secondary">{Object.entries(p.genotypeRatio).map(([k, v]) => `${v} ${k}`).join(' : ')}</p>
            <p className="text-2xs text-text-muted mt-1.5">Phenotype ratio</p>
            <p className="text-xs font-mono text-text-secondary">{Object.entries(p.phenotypeRatio).map(([k, v]) => `${v} ${k}`).join(' : ')}</p>
          </div>
        )}
      </div>
    )
  }

  const hw = state?.hw
  const p = hw?.p ?? params.initialP
  const q = 1 - p
  const viol = violations(params)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Stat label="p (A)" value={p.toFixed(3)} color="#3b82f6" />
        <Stat label="q (a)" value={q.toFixed(3)} color="#f59e0b" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="AA = p²" value={(hw?.freqAA ?? p * p).toFixed(3)} color="#3b82f6" />
        <Stat label="Aa = 2pq" value={(hw?.freqAa ?? 2 * p * q).toFixed(3)} color="#8b5cf6" />
        <Stat label="aa = q²" value={(hw?.freqaa ?? q * q).toFixed(3)} color="#f59e0b" />
      </div>
      <div className="flex items-center justify-between text-2xs">
        <span className="text-text-muted">Generation</span>
        <span className="font-mono text-text-secondary">{hw?.generation ?? 0}</span>
      </div>

      <ModeGate from="ap">
        <div className="border-t border-surface-4/40 pt-2.5">
          {viol.length === 0 ? (
            <p className="text-2xs text-accent-green leading-relaxed">
              At Hardy-Weinberg equilibrium: all five assumptions hold, so p and q stay constant across generations.
            </p>
          ) : (
            <>
              <p className="text-2xs text-accent-amber font-semibold mb-1">Assumption(s) violated → allele frequencies will change:</p>
              <ul className="space-y-0.5">
                {viol.map((x) => <li key={x} className="text-2xs text-text-secondary">• {x}</li>)}
              </ul>
            </>
          )}
        </div>
      </ModeGate>
    </div>
  )
}
