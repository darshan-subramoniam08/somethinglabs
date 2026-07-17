import { create } from 'zustand'
import type { GeneticsParams, GeneticsState } from '../engine/GeneticsTypes'
import { DEFAULT_PARAMS } from '../engine/GeneticsTypes'

interface GeneticsStore {
  params: GeneticsParams
  physicsState: GeneticsState | null

  // Interactive Punnett grid: the student's typed answers + whether they've checked
  studentGrid: string[][]
  checked: boolean

  updateParam: <K extends keyof GeneticsParams>(key: K, value: GeneticsParams[K]) => void
  setPhysicsState: (state: GeneticsState) => void
  resetPhysics: () => void

  setStudentCell: (row: number, col: number, value: string) => void
  setChecked: (checked: boolean) => void
  resetGrid: (rows: number, cols: number) => void
}

const emptyGrid = (rows: number, cols: number): string[][] =>
  Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''))

export const useGeneticsStore = create<GeneticsStore>((set) => ({
  params:       DEFAULT_PARAMS,
  physicsState: null,
  studentGrid:  emptyGrid(2, 2),
  checked:      false,

  updateParam: (key, value) =>
    set((s) => ({ params: { ...s.params, [key]: value } })),

  setPhysicsState: (state) => set({ physicsState: state }),
  resetPhysics: () => set({ physicsState: null }),

  setStudentCell: (row, col, value) =>
    set((s) => {
      const grid = s.studentGrid.map((r) => [...r])
      if (grid[row]) grid[row][col] = value
      return { studentGrid: grid }
    }),

  setChecked: (checked) => set({ checked }),

  resetGrid: (rows, cols) => set({ studentGrid: emptyGrid(rows, cols), checked: false }),
}))
