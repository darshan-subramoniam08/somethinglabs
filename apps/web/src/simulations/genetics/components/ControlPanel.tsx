import { Slider } from '@/shared/components/ui/Slider'
import { ModeGate } from '@/shared/components/scientific/ModeGate'
import { useGeneticsStore } from '../store/geneticsStore'
import { useUIStore } from '@/stores/uiStore'
import { cn } from '@/lib/cn'

const GENE1 = ['AA', 'Aa', 'aa']
const GENE2 = ['BB', 'Bb', 'bb']

function ParentSelect({ label, value, onChange, dihybrid }: { label: string; value: string; onChange: (v: string) => void; dihybrid: boolean }) {
  const g1 = value.slice(0, 2)
  const g2 = value.slice(2, 4) || 'Bb'
  return (
    <div>
      <p className="text-2xs text-text-muted mb-1">{label}</p>
      <div className="flex gap-1.5">
        <select value={g1} onChange={(e) => onChange(dihybrid ? e.target.value + g2 : e.target.value)}
          className="flex-1 bg-surface-2 border border-surface-4 rounded-lg px-2 py-1.5 text-xs font-mono text-text-primary focus:outline-none focus:border-accent-cyan/50">
          {GENE1.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        {dihybrid && (
          <select value={g2} onChange={(e) => onChange(g1 + e.target.value)}
            className="flex-1 bg-surface-2 border border-surface-4 rounded-lg px-2 py-1.5 text-xs font-mono text-text-primary focus:outline-none focus:border-accent-cyan/50">
            {GENE2.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        )}
      </div>
    </div>
  )
}

export function GeneticsControlPanel() {
  const { params, updateParam } = useGeneticsStore()
  const mode = useUIStore((s) => s.mode)
  const dihybrid = params.crossType === 'dihybrid'

  const setCross = (ct: 'monohybrid' | 'dihybrid') => {
    updateParam('crossType', ct)
    // Reset parents to sensible defaults for the cross type
    updateParam('parent1', ct === 'dihybrid' ? 'AaBb' : 'Aa')
    updateParam('parent2', ct === 'dihybrid' ? 'AaBb' : 'Aa')
  }

  return (
    <div className="space-y-4">
      {/* Sub-mode selector — Punnett vs Hardy-Weinberg (HW available AP+) */}
      {mode !== 'beginner' && (
        <div>
          <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Mode</p>
          <div className="flex gap-1.5">
            {(['punnett', 'hardyweinberg'] as const).map((sm) => (
              <button key={sm} onClick={() => updateParam('subMode', sm)}
                className={cn('flex-1 px-2 py-1.5 rounded-lg border text-2xs font-medium transition-all',
                  params.subMode === sm ? 'bg-accent-cyan/12 border-accent-cyan/35 text-accent-cyan' : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40')}>
                {sm === 'punnett' ? 'Punnett Square' : 'Hardy-Weinberg'}
              </button>
            ))}
          </div>
        </div>
      )}

      {params.subMode === 'punnett' ? (
        <>
          {/* Cross type — dihybrid AP+ */}
          <ModeGate from="ap">
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted mb-2">Cross type</p>
              <div className="flex gap-1.5">
                {(['monohybrid', 'dihybrid'] as const).map((ct) => (
                  <button key={ct} onClick={() => setCross(ct)}
                    className={cn('flex-1 px-2 py-1.5 rounded-lg border text-2xs font-medium capitalize transition-all',
                      params.crossType === ct ? 'bg-accent-violet/15 border-accent-violet/40 text-accent-violet' : 'bg-surface-3/30 border-surface-4/50 text-text-secondary hover:border-surface-5/40')}>
                    {ct}
                  </button>
                ))}
              </div>
            </div>
          </ModeGate>

          <ParentSelect label="Parent 1 genotype" value={params.parent1} onChange={(v) => updateParam('parent1', v)} dihybrid={dihybrid} />
          <ParentSelect label="Parent 2 genotype" value={params.parent2} onChange={(v) => updateParam('parent2', v)} dihybrid={dihybrid} />
          <p className="text-2xs text-text-muted leading-relaxed">
            Uppercase = dominant allele, lowercase = recessive. Fill the grid in the center, then check your answer.
          </p>
        </>
      ) : (
        <>
          {/* Hardy-Weinberg controls */}
          <Slider label="Initial allele freq p (A)" value={params.initialP} min={0.05} max={0.95} step={0.05} color="#3b82f6" onChange={(v) => updateParam('initialP', v)} />
          <p className="text-2xs text-text-muted">q = {(1 - params.initialP).toFixed(2)} · press play to advance generations</p>

          <ModeGate from="engineering">
            <div className="space-y-3 border-t border-surface-4/40 pt-3">
              <p className="text-2xs font-semibold uppercase tracking-[0.1em] text-text-muted">Selection (fitness 0–1)</p>
              <Slider label="w(AA)" value={params.fitnessAA} min={0} max={1} step={0.05} color="#3b82f6" onChange={(v) => updateParam('fitnessAA', v)} />
              <Slider label="w(Aa)" value={params.fitnessAa} min={0} max={1} step={0.05} color="#8b5cf6" onChange={(v) => updateParam('fitnessAa', v)} />
              <Slider label="w(aa)" value={params.fitnessaa} min={0} max={1} step={0.05} color="#f59e0b" onChange={(v) => updateParam('fitnessaa', v)} />
              <div className="border-t border-surface-4/40 pt-3 space-y-3">
                <Slider label="Mutation rate (A→a)" value={params.mutationRate} min={0} max={0.1} step={0.005} color="#ef4444" onChange={(v) => updateParam('mutationRate', v)} />
                <Slider label="Migration rate" value={params.migrationRate} min={0} max={0.2} step={0.01} color="#22d3ee" onChange={(v) => updateParam('migrationRate', v)} />
                <Slider label="Population size" value={params.populationSize} min={20} max={2000} step={20} color="#10b981" onChange={(v) => updateParam('populationSize', v)} />
                <p className="text-2xs text-text-muted leading-relaxed">Small populations drift more erratically — try 20 vs 2000 under the same selection.</p>
              </div>
            </div>
          </ModeGate>
        </>
      )}
    </div>
  )
}
