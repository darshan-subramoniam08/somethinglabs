import { Canvas } from '@react-three/fiber'
import { Suspense, type ReactNode } from 'react'
import * as THREE from 'three'
import { cn } from '@/lib/cn'

interface SceneCanvasProps {
  children: ReactNode
  className?: string
  shadows?: boolean
  dpr?: [number, number]
  toneMapping?: THREE.ToneMapping
  toneMappingExposure?: number
}

export function SceneCanvas({
  children,
  className,
  shadows = true,
  dpr = [1, 1.5],
  toneMapping = THREE.ACESFilmicToneMapping,
  toneMappingExposure = 1.0,
}: SceneCanvasProps) {
  return (
    <div className={cn('w-full h-full', className)}>
      <Canvas
        shadows={shadows}
        dpr={dpr}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping,
          toneMappingExposure,
        }}
        camera={{ fov: 46, near: 0.01, far: 500, position: [3.5, 3.2, 5.5] }}
        style={{ background: '#080b12' }}
      >
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  )
}
