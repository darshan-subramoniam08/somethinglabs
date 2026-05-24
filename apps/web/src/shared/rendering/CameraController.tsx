import { OrbitControls } from '@react-three/drei'
import { useSettingsStore } from '@/stores/settingsStore'

export function CameraController() {
  const cameraMode = useSettingsStore((s) => s.scene.camera.mode)

  if (cameraMode !== 'orbit') return null

  return (
    <OrbitControls
      target={[0, 0, 0]}
      enablePan={false}
      enableZoom={true}
      enableRotate={true}
      minDistance={3}
      maxDistance={18}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.78}
      dampingFactor={0.06}
      enableDamping
    />
  )
}
