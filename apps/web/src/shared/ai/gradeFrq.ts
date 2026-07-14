export interface GradeResult {
  score: number
  matchedPoints: string[]
  missedPoints: string[]
  feedback: string
  source: string   // "gemini" | "stub"
}

// Grades a free-response answer against its rubric via the backend. Fails soft:
// on any error/timeout/offline it returns a source:"stub" result so the UI can
// clearly say grading is offline rather than showing a fabricated score.
export async function gradeFrq(
  prompt: string,
  rubricPoints: string[],
  studentResponse: string,
): Promise<GradeResult> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const env = (import.meta as any).env as Record<string, string> | undefined
  const base = env?.VITE_API_URL ?? ''

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)   // grading can be slower than chat
  try {
    const res = await fetch(`${base}/api/ai/grade-frq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, rubricPoints, studentResponse }),
      signal: controller.signal,
    })
    if (!res.ok) throw new Error(`grade-frq ${res.status}`)
    return (await res.json()) as GradeResult
  } catch {
    return {
      score: 0,
      matchedPoints: [],
      missedPoints: rubricPoints,
      feedback: 'AI grading is offline — review the rubric points yourself.',
      source: 'stub',
    }
  } finally {
    clearTimeout(timer)
  }
}
