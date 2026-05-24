import { Grid } from '@react-three/drei'
import { useSettingsStore } from '@/stores/settingsStore'

export function SceneGrid() {
  const showGrid = useSettingsStore((s) => s.scene.showGrid)
  if (!showGrid) return null

  return (
    <Grid
      infiniteGrid
      cellSize={0.5}
      cellThickness={0.4}
      cellColor="#21262d"
      sectionSize={2}
      sectionThickness={0.8}
      sectionColor="#30363d"
      fadeDistance={20}
      fadeStrength={1.5}
      position={[0, -0.01, 0]}
    />
  )
}
