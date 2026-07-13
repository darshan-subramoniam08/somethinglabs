import { Play, Pause, Square, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { useSimulationStore } from '@/stores/simulationStore'
import { useClassroomStore } from '@/stores/classroomStore'
import { useEducationalStore } from '@/stores/educationalStore'
import type { PlaybackStatus } from '@/types'

interface PlaybackControlsProps {
  onPlay: () => void
  onPause: () => void
  onStop: () => void
  onReset: () => void
}

const STATUS_ICONS: Record<PlaybackStatus, typeof Play> = {
  idle:    Play,
  playing: Pause,
  paused:  Play,
}

export function PlaybackControls({ onPlay, onPause, onStop, onReset }: PlaybackControlsProps) {
  const { status, elapsedTime } = useSimulationStore()
  const teacherMode    = useClassroomStore((s) => s.teacherMode)
  const activeChallenge = useEducationalStore((s) => s.activeChallenge)
  const challengePhase  = useEducationalStore((s) => s.challengePhase)

  // In Teacher Mode, require a locked prediction before play becomes available
  // (only while a guided challenge is open and still in its intro/predict phase).
  const predictionPending = teacherMode && activeChallenge !== null &&
    (challengePhase === 'intro' || challengePhase === 'predict')
  const playBlocked = predictionPending && status !== 'playing'

  const handlePlayPause = () => {
    if (status === 'playing') onPause()
    else if (!playBlocked) onPlay()
  }

  const formatTime = (t: number) => {
    const s  = Math.floor(t)
    const ms = Math.floor((t - s) * 1000)
    return `${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}s`
  }

  const PlayPauseIcon = STATUS_ICONS[status]

  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-xs text-text-muted w-20 text-right tabular-nums">
        {formatTime(elapsedTime)}
      </span>

      {/* Play/Pause — primary (cyan) when actively playing */}
      <Button
        variant={status === 'playing' ? 'primary' : 'ghost'}
        size="icon"
        onClick={handlePlayPause}
        disabled={playBlocked}
        title={playBlocked ? 'Make a prediction first (Teacher Mode)' : status === 'playing' ? 'Pause' : 'Play'}
        className={status !== 'playing' ? 'hover:text-accent-cyan' : ''}
      >
        <PlayPauseIcon size={15} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onStop}
        title="Stop"
        disabled={status === 'idle'}
        className="hover:text-accent-red hover:bg-accent-red/10"
      >
        <Square size={13} />
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={onReset}
        title="Reset"
        className="hover:text-text-primary"
      >
        <RotateCcw size={13} />
      </Button>
    </div>
  )
}
