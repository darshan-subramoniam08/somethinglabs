import { AIProvider } from '@/shared/ai/AIContext'
import type { ReactNode } from 'react'

// Root provider tree. Add new providers here as the platform grows.
// Order: outermost providers first.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <AIProvider>
      {children}
    </AIProvider>
  )
}
