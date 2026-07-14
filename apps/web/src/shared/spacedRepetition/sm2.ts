export interface SM2State {
  easeFactor: number
  intervalDays: number
  repetitions: number
}

// quality: 0 = "Again" (forgot), 1 = "Good" (recalled with effort), 2 = "Easy" (recalled instantly)
export function sm2(state: SM2State, quality: 0 | 1 | 2): SM2State {
  const q = quality === 0 ? 2 : quality === 1 ? 4 : 5
  let { easeFactor, intervalDays, repetitions } = state

  if (q < 3) {
    repetitions = 0
    intervalDays = 1
  } else {
    repetitions += 1
    if (repetitions === 1) intervalDays = 1
    else if (repetitions === 2) intervalDays = 6
    else intervalDays = Math.round(intervalDays * easeFactor)
  }

  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)))
  return { easeFactor, intervalDays, repetitions }
}

export function nextReviewDate(intervalDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() + intervalDays)
  return d.toISOString().split('T')[0]
}

export const DEFAULT_SM2: SM2State = { easeFactor: 2.5, intervalDays: 0, repetitions: 0 }
