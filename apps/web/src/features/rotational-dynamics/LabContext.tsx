import { createContext, useContext, type ReactNode } from 'react'

interface LabContextValue {
  exportCSV: () => void
}

const LabContext = createContext<LabContextValue>({ exportCSV: () => {} })

export function LabProvider({
  exportCSV,
  children,
}: {
  exportCSV: () => void
  children: ReactNode
}) {
  return <LabContext.Provider value={{ exportCSV }}>{children}</LabContext.Provider>
}

export const useLabContext = () => useContext(LabContext)
