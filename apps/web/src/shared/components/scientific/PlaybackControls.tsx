import { Play, Pause, Square, RotateCcw } from 'lucide-react'
import { Button } from '../ui/Button'
import { useSimulationStore } from '@/stores/simulationStore'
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

  const handlePlayPause = () => {
    if (status === 'playing') onPause()
    else onPlay()
  }

  const formatTime = (t: number) => {
    const s = Math.floor(t)
    const ms = Math.floor((t - s) * 1000)
    return `${s.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}s`
  }

  const PlayPauseIcon = STATUS_ICONS[status]

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs text-text-muted w-20 text-right">
        {formatTime(elapsedTime)}
      </span>
      <Button variant="ghost" size="icon" onClick={handlePlayPause} title={status === 'playing' ? 'Pause' : 'Play'}>
        <PlayPauseIcon size={16} />
      </Button>
      <Button variant="ghost" size="icon" onClick={onStop} title="Stop" disabled={status === 'idle'}>
        <Square size={14} />
      </Button>
      <Button variant="ghost" size="icon" onClick={onReset} title="Reset">
        <RotateCcw size={14} />
      </Button>
    </div>
  )
}
