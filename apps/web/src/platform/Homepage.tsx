import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Atom, ChevronRight, Beaker, FlaskConical, Zap, GraduationCap, RotateCcw, Layers, BarChart3, PenLine, Database, type LucideIcon } from 'lucide-react'
import { pluginRegistry } from '@/core/simulation/PluginRegistry'
import type { SimulationMetadata } from '@/core/simulation/SimulationPlugin'
import { useClassroomStore } from '@/stores/classroomStore'
import { useEducationalStore } from '@/stores/educationalStore'
import { useExperimentStore } from '@/stores/experimentStore'
import { useTimelineStore } from '@/stores/timelineStore'
import { getDueFlashcards } from '@/shared/supabase/progressService'
import { OnboardingTour } from './OnboardingTour'
import { cn } from '@/lib/cn'

// Study entry points: spaced-repetition review, progress, and FRQ practice.
function StudyStrip() {
  const [due, setDue] = useState<number | null>(null)
  useEffect(() => {
    let alive = true
    getDueFlashcards().then((ids) => { if (alive) setDue(ids.length) })
    return () => { alive = false }
  }, [])

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
      <Link to="/review" className="flex items-center gap-3 rounded-2xl border border-surface-4 bg-surface-1 p-4 hover:border-accent-cyan/40 transition-colors">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/25 shrink-0">
          <Layers size={18} className="text-accent-cyan" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-text-primary">Review</p>
          <p className="text-2xs text-text-muted">
            {due === null ? 'Spaced repetition' : due > 0 ? `${due} card${due === 1 ? '' : 's'} due today` : 'Study flashcards'}
          </p>
        </div>
        {due !== null && due > 0 && (
          <span className="text-2xs font-bold text-accent-cyan bg-accent-cyan/10 border border-accent-cyan/30 rounded-full px-2 py-0.5 tabular-nums">{due}</span>
        )}
      </Link>

      <Link to="/frq" className="flex items-center gap-3 rounded-2xl border border-surface-4 bg-surface-1 p-4 hover:border-accent-violet/40 transition-colors">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-violet/10 border border-accent-violet/25 shrink-0">
          <PenLine size={18} className="text-accent-violet" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-text-primary">FRQ Practice</p>
          <p className="text-2xs text-text-muted">AI-graded free response</p>
        </div>
      </Link>

      <Link to="/progress" className="flex items-center gap-3 rounded-2xl border border-surface-4 bg-surface-1 p-4 hover:border-accent-green/40 transition-colors">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-green/10 border border-accent-green/25 shrink-0">
          <BarChart3 size={18} className="text-accent-green" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-text-primary">Progress</p>
          <p className="text-2xs text-text-muted">Mastery, streak & next step</p>
        </div>
      </Link>

      <Link to="/research" className="flex items-center gap-3 rounded-2xl border border-surface-4 bg-surface-1 p-4 hover:border-accent-cyan/40 transition-colors">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/25 shrink-0">
          <Database size={18} className="text-accent-cyan" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-text-primary">Research</p>
          <p className="text-2xs text-text-muted">Explore & replicate datasets</p>
        </div>
      </Link>
    </div>
  )
}

type Discipline = SimulationMetadata['discipline'] | 'all'

const DISCIPLINE_COLORS: Record<SimulationMetadata['discipline'], string> = {
  physics:     'text-accent-cyan   bg-accent-cyan/10   border-accent-cyan/25',
  biology:     'text-accent-green  bg-accent-green/10  border-accent-green/25',
  chemistry:   'text-accent-amber  bg-accent-amber/10  border-accent-amber/25',
  mathematics: 'text-accent-violet bg-accent-violet/10 border-accent-violet/25',
  engineering: 'text-accent-blue   bg-accent-blue/10   border-accent-blue/25',
}

const DISCIPLINE_ICONS: Record<SimulationMetadata['discipline'], LucideIcon> = {
  physics:     Atom,
  biology:     FlaskConical,
  chemistry:   Beaker,
  mathematics: Zap,
  engineering: Zap,
}

const DIFFICULTY_LABELS: Record<SimulationMetadata['difficulty'], string> = {
  introductory: 'Introductory',
  intermediate: 'Intermediate',
  advanced:     'Advanced',
}

// Animated particle field for hero section
function HeroParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 24 }, (_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width:  2 + (i % 3),
            height: 2 + (i % 3),
            left:   `${(i * 17 + 11) % 100}%`,
            top:    `${(i * 23 + 7) % 100}%`,
            backgroundColor: i % 3 === 0 ? '#22d3ee' : i % 3 === 1 ? '#10b981' : '#8b5cf6',
            opacity: 0.2 + (i % 4) * 0.1,
          }}
          animate={{
            y:       [0, -18, 0],
            opacity: [0.15, 0.4, 0.15],
          }}
          transition={{
            duration:   4 + (i % 5),
            repeat:     Infinity,
            delay:      (i * 0.37) % 4,
            ease:       'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

function SimulationCard({ metadata, onClick }: { metadata: SimulationMetadata; onClick: () => void }) {
  const DisciplineIcon = DISCIPLINE_ICONS[metadata.discipline] ?? Atom
  const disciplineClass = DISCIPLINE_COLORS[metadata.discipline]

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="group w-full text-left rounded-2xl border border-surface-4 bg-surface-1 overflow-hidden shadow-panel hover:border-surface-5/60 hover:shadow-panel-lg transition-shadow duration-200"
    >
      {/* Card header */}
      <div className="h-32 relative bg-surface-2 flex items-center justify-center overflow-hidden border-b border-surface-4/70">
        {/* Background glow */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-400"
          style={{
            background: `radial-gradient(ellipse at center, ${metadata.discipline === 'physics' ? '#22d3ee12' : metadata.discipline === 'biology' ? '#10b98112' : '#8b5cf612'} 0%, transparent 70%)`,
          }}
        />
        <span className="text-5xl relative z-10 group-hover:scale-110 transition-transform duration-300 select-none">
          {metadata.icon}
        </span>
      </div>

      {/* Card body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="text-sm font-bold text-text-primary leading-tight">{metadata.title}</h3>
            <p className="text-2xs text-text-muted mt-0.5 leading-snug">{metadata.subtitle}</p>
          </div>
          <ChevronRight
            size={14}
            className="text-text-muted group-hover:text-text-secondary group-hover:translate-x-0.5 transition-all duration-150 shrink-0 mt-0.5"
          />
        </div>

        <p className="text-2xs text-text-muted leading-relaxed mb-3 line-clamp-2">
          {metadata.description}
        </p>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Discipline badge */}
          <span className={cn('inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full border', disciplineClass)}>
            <DisciplineIcon size={9} />
            {metadata.discipline.charAt(0).toUpperCase() + metadata.discipline.slice(1)}
          </span>

          {/* Difficulty */}
          <span className="text-2xs text-text-muted border border-surface-4/70 rounded-full px-2 py-0.5">
            {DIFFICULTY_LABELS[metadata.difficulty]}
          </span>
        </div>
      </div>
    </motion.button>
  )
}

export function Homepage() {
  const navigate            = useNavigate()
  const [filter, setFilter] = useState<Discipline>('all')
  const [navigating, setNavigating] = useState<string | null>(null)

  const teacherMode       = useClassroomStore((s) => s.teacherMode)
  const toggleTeacherMode = useClassroomStore((s) => s.toggleTeacherMode)

  const resetAllProgress = () => {
    useEducationalStore.getState().resetProgress()
  }

  // "New Session" — clears cross-cutting classroom state without a page reload.
  const newSession = () => {
    useEducationalStore.getState().resetProgress()
    useExperimentStore.getState().clearAll()
    useTimelineStore.getState().clear()
  }

  const allPlugins = pluginRegistry.getAll()
  const filtered   = filter === 'all'
    ? allPlugins
    : allPlugins.filter((p) => p.metadata.discipline === filter)

  const disciplines = Array.from(new Set(allPlugins.map((p) => p.metadata.discipline)))

  const handleCardClick = (id: string) => {
    setNavigating(id)
    setTimeout(() => navigate(`/sim/${id}`), 220)
  }

  return (
    <AnimatePresence>
      {!navigating && (
        <motion.div
          key="homepage"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="min-h-screen bg-surface-0 text-text-primary"
        >
          {/* Teacher Mode controls (top-right) */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            {teacherMode && (
              <>
                <button
                  onClick={resetAllProgress}
                  className="inline-flex items-center gap-1.5 text-2xs font-semibold px-2.5 py-1.5 rounded-lg border border-surface-4 bg-surface-2 text-text-secondary hover:text-text-primary hover:border-surface-5/50 transition-all"
                  title="Clear completed challenges, notebook, and bookmarks"
                >
                  <RotateCcw size={11} />
                  Reset All Progress
                </button>
                <button
                  onClick={newSession}
                  className="inline-flex items-center gap-1.5 text-2xs font-semibold px-2.5 py-1.5 rounded-lg border border-accent-amber/30 bg-accent-amber/10 text-accent-amber hover:bg-accent-amber/20 transition-all"
                  title="Start a fresh session between class periods"
                >
                  New Session
                </button>
              </>
            )}
            <button
              onClick={toggleTeacherMode}
              className={cn(
                'inline-flex items-center gap-1.5 text-2xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all',
                teacherMode
                  ? 'bg-accent-green/10 border-accent-green/30 text-accent-green'
                  : 'bg-surface-2 border-surface-4 text-text-secondary hover:text-text-primary hover:border-surface-5/50',
              )}
              title="Toggle Teacher Mode"
            >
              <GraduationCap size={12} />
              Teacher Mode {teacherMode ? 'On' : 'Off'}
            </button>
          </div>

          {/* Hero */}
          <section className="relative py-20 px-6 text-center overflow-hidden border-b border-surface-4">
            <HeroParticles />

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="relative z-10 max-w-2xl mx-auto"
            >
              <div className="flex items-center justify-center gap-2.5 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20">
                  <Atom size={20} className="text-accent-cyan" strokeWidth={1.5} />
                </div>
                <span className="text-xl font-bold text-text-primary tracking-tight">Continuum</span>
              </div>

              <h1 className="text-4xl font-bold text-text-primary tracking-tight leading-tight mb-4">
                Interactive Scientific
                <span className="text-accent-cyan"> Computing</span>
              </h1>
              <p className="text-base text-text-secondary leading-relaxed max-w-lg mx-auto">
                Explore physics, biology, and chemistry through immersive simulations with an AI tutor that adapts to your level.
              </p>
            </motion.div>
          </section>

          {/* Simulation browser */}
          <section className="max-w-5xl mx-auto px-6 py-12">
            {/* Study entry points */}
            <StudyStrip />

            {/* Filter pills */}
            <div className="flex items-center gap-2 flex-wrap mb-8">
              {(['all', ...disciplines] as Discipline[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setFilter(d)}
                  className={cn(
                    'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150',
                    filter === d
                      ? 'bg-accent-cyan/10 border-accent-cyan/30 text-accent-cyan'
                      : 'bg-surface-2 border-surface-4 text-text-secondary hover:border-surface-5/50 hover:text-text-primary',
                  )}
                >
                  {d === 'all' ? 'All' : d.charAt(0).toUpperCase() + d.slice(1)}
                </button>
              ))}
            </div>

            {/* Cards grid */}
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((plugin) => (
                  <motion.div
                    key={plugin.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                  >
                    <SimulationCard
                      metadata={plugin.metadata}
                      onClick={() => handleCardClick(plugin.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </section>

          {/* Footer */}
          <footer className="border-t border-surface-4 py-6 text-center">
            <p className="text-2xs text-text-muted">Built with scientific precision · Continuum Platform</p>
          </footer>

          {/* First-visit onboarding */}
          <OnboardingTour />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
