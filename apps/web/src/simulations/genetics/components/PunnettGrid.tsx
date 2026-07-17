import { useGeneticsStore } from '../store/geneticsStore'
import { canonicalize } from '../engine/punnett'
import { cn } from '@/lib/cn'

const PHENO_LABEL: Record<string, string> = { dom: 'dominant', rec: 'recessive' }
function phenoName(key: string): string {
  return key.split('-').map((p) => PHENO_LABEL[p] ?? p).join(' / ')
}

export function PunnettGrid() {
  const punnett = useGeneticsStore((s) => s.physicsState?.punnett)
  const { studentGrid, checked, setStudentCell, setChecked, resetGrid } = useGeneticsStore()

  if (!punnett) return null
  const { gametes1, gametes2, grid, genotypeRatio, phenotypeRatio } = punnett
  const alleleLen = grid[0]?.[0]?.length ?? 2

  const correctCount = grid.reduce((sum, row, r) =>
    sum + row.reduce((s2, correct, c) => s2 + (canonicalize(studentGrid[r]?.[c] ?? '') === correct ? 1 : 0), 0), 0)
  const total = punnett.totalCells

  const showAnswers = () => {
    resetGrid(gametes1.length, gametes2.length)
    // fill after reset
    setTimeout(() => {
      grid.forEach((row, r) => row.forEach((geno, c) => setStudentCell(r, c, geno)))
      setChecked(true)
    }, 0)
  }

  return (
    <div className="w-full h-full overflow-auto flex flex-col items-center justify-center p-6 gap-5">
      <p className="text-sm font-semibold text-text-primary">Fill in the Punnett square, then check your answer</p>

      {/* Grid */}
      <div className="inline-block">
        <table className="border-separate border-spacing-1">
          <tbody>
            {/* Header row: gamete2 across the top */}
            <tr>
              <td className="w-12 h-12" />
              {gametes2.map((g, c) => (
                <td key={c} className="w-14 h-12 text-center align-middle">
                  <span className="text-sm font-bold font-mono text-accent-cyan">{g}</span>
                </td>
              ))}
            </tr>
            {gametes1.map((g1, r) => (
              <tr key={r}>
                {/* gamete1 header on the left */}
                <td className="w-12 h-14 text-center align-middle">
                  <span className="text-sm font-bold font-mono text-accent-violet">{g1}</span>
                </td>
                {gametes2.map((_, c) => {
                  const correct = grid[r][c]
                  const val = studentGrid[r]?.[c] ?? ''
                  const isCorrect = canonicalize(val) === correct
                  const cellState = !checked ? 'idle' : isCorrect ? 'ok' : val.trim() ? 'bad' : 'empty'
                  return (
                    <td key={c}>
                      <input
                        value={val}
                        onChange={(e) => setStudentCell(r, c, e.target.value)}
                        maxLength={alleleLen}
                        placeholder="?"
                        className={cn(
                          'w-14 h-14 text-center font-mono font-bold text-sm rounded-lg border-2 transition-colors focus:outline-none',
                          cellState === 'idle' && 'bg-surface-2 border-surface-4 text-text-primary focus:border-accent-cyan/60',
                          cellState === 'ok' && 'bg-accent-green/15 border-accent-green/50 text-accent-green',
                          cellState === 'bad' && 'bg-red-500/15 border-red-500/50 text-red-400',
                          cellState === 'empty' && 'bg-surface-2 border-surface-4/60 text-text-muted',
                        )}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button onClick={() => setChecked(true)} className="text-xs font-semibold text-accent-cyan border border-accent-cyan/30 bg-accent-cyan/10 px-4 py-2 rounded-lg hover:bg-accent-cyan/20 transition-all">
          Check answer
        </button>
        <button onClick={showAnswers} className="text-xs font-semibold text-text-secondary border border-surface-4 bg-surface-2 px-4 py-2 rounded-lg hover:text-text-primary transition-all">
          Show answers
        </button>
        <button onClick={() => resetGrid(gametes1.length, gametes2.length)} className="text-xs font-semibold text-text-muted border border-surface-4/60 bg-surface-2/60 px-4 py-2 rounded-lg hover:text-text-secondary transition-all">
          Clear
        </button>
      </div>

      {/* Results after checking */}
      {checked && (
        <div className="text-center space-y-2">
          <p className={cn('text-sm font-bold', correctCount === total ? 'text-accent-green' : 'text-accent-amber')}>
            {correctCount}/{total} cells correct
          </p>
          <div className="flex items-center justify-center gap-6 text-xs">
            <div>
              <p className="text-2xs uppercase tracking-wide text-text-muted mb-0.5">Genotype ratio</p>
              <p className="font-mono text-text-secondary">
                {Object.entries(genotypeRatio).map(([k, v]) => `${v} ${k}`).join(' : ')}
              </p>
            </div>
            <div>
              <p className="text-2xs uppercase tracking-wide text-text-muted mb-0.5">Phenotype ratio</p>
              <p className="font-mono text-text-secondary">
                {Object.entries(phenotypeRatio).map(([k, v]) => `${v} ${phenoName(k)}`).join(' : ')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
