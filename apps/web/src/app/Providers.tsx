import { BrowserRouter } from 'react-router-dom'
import { AIProvider } from '@/shared/ai/AIContext'
import type { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <AIProvider>
        {children}
      </AIProvider>
    </BrowserRouter>
  )
}
