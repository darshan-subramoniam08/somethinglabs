import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, AlertTriangle, FlaskConical, ChevronRight, Database } from 'lucide-react'
import { ALL_DATASETS } from '@/content/research'
import type { ResearchDataset } from '@/content/types'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'
import { cn } from '@/lib/cn'

type Filter = 'all' | ResearchDataset['discipline']

const DISCIPLINE_STYLES: Record<ResearchDataset['discipline'], string> = {
  physics:   'text-accent-cyan border-accent-cyan/25 bg-accent-cyan/10',
  chemistry: 'text-accent-amber border-accent-amber/25 bg-accent-amber/10',
  biology:   'text-accent-green border-accent-green/25 bg-accent-green/10',
}

function DatasetCard({ ds, onClick }: { ds: ResearchDataset; onClick: () => void }) {
  const simTitle = ds.simulationId && pluginRegistry.has(ds.simulationId) ? pluginRegistry.get(ds.simulationId).metadata.title : null
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.15 }}
      className="w-full text-left rounded-2xl border border-surface-4 bg-surface-1 p-5 hover:border-surface-5/60 hover:shadow-panel transition-all"
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-bold text-text-primary leading-snug">{ds.title}</p>
        <ChevronRight size={14} className="text-text-muted shrink-0 mt-0.5" />
      </div>
      <p className="text-2xs text-text-muted leading-relaxed line-clamp-2 mb-3">{ds.description}</p>
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className={cn('inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full border capitalize', DISCIPLINE_STYLES[ds.discipline])}>
          {ds.discipline}
        </span>
        {ds.isSynthetic && (
          <span className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full border text-accent-amber border-accent-amber/30 bg-accent-amber/10">
            <AlertTriangle size={9} /> Synthetic
          </span>
        )}
        {simTitle && (
          <span className="inline-flex items-center gap-1 text-2xs text-text-muted border border-surface-4/70 rounded-full px-2 py-0.5">
            <FlaskConical size={9} /> {simTitle}
          </span>
        )}
      </div>
    </motion.button>
  )
}

export function ResearchHub() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')

  const disciplines = Array.from(new Set(ALL_DATASETS.map((d) => d.discipline)))
  const shown = filter === 'all' ? ALL_DATASETS : ALL_DATASETS.filter((d) => d.discipline === filter)

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary">
      <div className="flex items-center justify-between px-6 py-4 border-b border-surface-4">
        <button onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
          <ArrowLeft size={14} /> Home
        </button>
        <span className="text-xs font-semibold text-text-secondary">Research Hub</span>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20">
            <Database size={17} className="text-accent-cyan" />
          </div>
          <h1 className="text-lg font-bold text-text-primary">Data Explorer</h1>
        </div>
        <p className="text-xs text-text-muted mb-6 max-w-lg">
          Explore datasets, compute statistics, and replicate studies directly in the matching simulation to compare model against measurement.
        </p>

        {/* Discipline filter */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          {(['all', ...disciplines] as Filter[]).map((d) => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              className={cn('px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all capitalize',
                filter === d ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan' : 'bg-surface-2 border-surface-4 text-text-secondary hover:text-text-primary')}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {shown.map((ds) => (
            <DatasetCard key={ds.id} ds={ds} onClick={() => navigate(`/research/${ds.id}`)} />
          ))}
        </div>
        {shown.length === 0 && <p className="text-sm text-text-muted">No datasets in this discipline yet.</p>}

        <p className="text-2xs text-text-muted mt-8 leading-relaxed">
          Looking to publish your own dataset?{' '}
          <Link to="/" className="text-accent-cyan hover:underline">Researcher submissions</Link> are coming — reach out if you have data to share.
        </p>
      </div>
    </div>
  )
}
