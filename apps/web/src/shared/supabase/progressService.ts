import { supabase, isSupabaseConfigured } from './client'
import { useIdentityStore } from '@/stores/identityStore'
import { sm2, nextReviewDate, DEFAULT_SM2, type SM2State } from '@/shared/spacedRepetition/sm2'

// ── helpers ──────────────────────────────────────────────────────────────────

function uid(): string | null {
  return useIdentityStore.getState().userId
}

// Returns true when we can actually persist (configured + signed in).
function canPersist(): string | null {
  if (!isSupabaseConfigured()) return null
  return uid()
}

function isoDate(d = new Date()): string {
  // Local YYYY-MM-DD (avoids UTC off-by-one for streak/day boundaries).
  const off = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - off).toISOString().slice(0, 10)
}

// ── daily activity ───────────────────────────────────────────────────────────

type DailyDelta = Partial<{
  questionsAnswered: number
  questionsCorrect: number
  flashcardsReviewed: number
  simulationsOpened: number
  studyMinutes: number
}>

export async function updateDailyActivity(delta: DailyDelta): Promise<void> {
  const userId = canPersist()
  if (!userId) return
  try {
    const date = isoDate()
    const { data: existing } = await supabase!
      .from('daily_activity')
      .select('*')
      .eq('user_id', userId)
      .eq('date', date)
      .maybeSingle()

    const row = {
      user_id: userId,
      date,
      questions_answered:  (existing?.questions_answered  ?? 0) + (delta.questionsAnswered  ?? 0),
      questions_correct:   (existing?.questions_correct   ?? 0) + (delta.questionsCorrect   ?? 0),
      flashcards_reviewed: (existing?.flashcards_reviewed ?? 0) + (delta.flashcardsReviewed ?? 0),
      simulations_opened:  (existing?.simulations_opened  ?? 0) + (delta.simulationsOpened  ?? 0),
      study_minutes:       (existing?.study_minutes       ?? 0) + (delta.studyMinutes       ?? 0),
    }
    await supabase!.from('daily_activity').upsert(row, { onConflict: 'user_id,date' })
  } catch (err) {
    console.warn('updateDailyActivity failed:', err)
  }
}

// ── streak ───────────────────────────────────────────────────────────────────

export async function updateStreak(): Promise<void> {
  const userId = canPersist()
  if (!userId) return
  try {
    const today = isoDate()
    const yesterday = isoDate(new Date(Date.now() - 86400000))

    const { data: stats } = await supabase!
      .from('learner_stats')
      .select('streak, last_activity_date')
      .eq('user_id', userId)
      .maybeSingle()

    const last = stats?.last_activity_date as string | undefined
    if (last === today) return   // already counted today

    let streak: number
    if (last === yesterday) streak = (stats?.streak ?? 0) + 1
    else streak = 1              // gap (or first ever) → reset to 1

    await supabase!.from('learner_stats').upsert(
      { user_id: userId, streak, last_activity_date: today, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' },
    )
  } catch (err) {
    console.warn('updateStreak failed:', err)
  }
}

export async function getStreak(): Promise<number> {
  const userId = canPersist()
  if (!userId) return 0
  try {
    const { data } = await supabase!
      .from('learner_stats')
      .select('streak')
      .eq('user_id', userId)
      .maybeSingle()
    return data?.streak ?? 0
  } catch (err) {
    console.warn('getStreak failed:', err)
    return 0
  }
}

// ── question attempts ────────────────────────────────────────────────────────

export async function recordQuestionAttempt(
  questionId: string,
  apUnit: string,
  simulationId: string | null,
  isCorrect: boolean,
  level: string,
): Promise<void> {
  const userId = canPersist()
  if (!userId) return
  try {
    await supabase!.from('question_attempts').insert({
      user_id: userId,
      question_id: questionId,
      ap_unit: apUnit,
      simulation_id: simulationId,
      is_correct: isCorrect,
      level,
    })
    await updateDailyActivity({ questionsAnswered: 1, questionsCorrect: isCorrect ? 1 : 0 })
    await updateStreak()
  } catch (err) {
    console.warn('recordQuestionAttempt failed:', err)
  }
}

export async function getMasteryByUnit(): Promise<
  Record<string, { attempted: number; correct: number; accuracy: number }>
> {
  const userId = canPersist()
  if (!userId) return {}
  try {
    const { data } = await supabase!
      .from('question_attempts')
      .select('ap_unit, is_correct')
      .eq('user_id', userId)

    const out: Record<string, { attempted: number; correct: number; accuracy: number }> = {}
    for (const row of data ?? []) {
      const unit = row.ap_unit as string
      const entry = out[unit] ?? { attempted: 0, correct: 0, accuracy: 0 }
      entry.attempted += 1
      if (row.is_correct) entry.correct += 1
      out[unit] = entry
    }
    for (const unit of Object.keys(out)) {
      const e = out[unit]
      e.accuracy = e.attempted > 0 ? e.correct / e.attempted : 0
    }
    return out
  } catch (err) {
    console.warn('getMasteryByUnit failed:', err)
    return {}
  }
}

// ── flashcards (SM-2) ────────────────────────────────────────────────────────

// quality: 0 = forgot ("Again"), 1 = recalled with effort ("Good"), 2 = easy.
// Returns the resulting review interval in days (computed even when offline, so
// the review UI can summarise scheduling regardless of persistence).
export async function recordFlashcardReview(cardId: string, quality: 0 | 1 | 2): Promise<number> {
  const userId = canPersist()

  // Load prior SM-2 state when we can persist; otherwise start from defaults.
  let prior: SM2State = { ...DEFAULT_SM2 }
  if (userId) {
    try {
      const { data: prev } = await supabase!
        .from('flashcard_progress')
        .select('ease_factor, interval_days, repetitions')
        .eq('user_id', userId)
        .eq('card_id', cardId)
        .maybeSingle()
      if (prev) {
        prior = {
          easeFactor: prev.ease_factor ?? DEFAULT_SM2.easeFactor,
          intervalDays: prev.interval_days ?? DEFAULT_SM2.intervalDays,
          repetitions: prev.repetitions ?? DEFAULT_SM2.repetitions,
        }
      }
    } catch (err) {
      console.warn('recordFlashcardReview (load prior) failed:', err)
    }
  }

  const next = sm2(prior, quality)

  if (userId) {
    try {
      await supabase!.from('flashcard_progress').upsert(
        {
          user_id: userId,
          card_id: cardId,
          ease_factor: next.easeFactor,
          interval_days: next.intervalDays,
          repetitions: next.repetitions,
          next_review_date: nextReviewDate(next.intervalDays),
          last_reviewed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,card_id' },
      )
      await updateDailyActivity({ flashcardsReviewed: 1 })
      await updateStreak()
    } catch (err) {
      console.warn('recordFlashcardReview (persist) failed:', err)
    }
  }

  return next.intervalDays
}

export async function getDueFlashcards(limit = 50): Promise<string[]> {
  const userId = canPersist()
  if (!userId) return []
  try {
    const { data } = await supabase!
      .from('flashcard_progress')
      .select('card_id')
      .eq('user_id', userId)
      .lte('next_review_date', isoDate())
      .limit(limit)
    return (data ?? []).map((r) => r.card_id as string)
  } catch (err) {
    console.warn('getDueFlashcards failed:', err)
    return []
  }
}

// ── FRQ attempts ─────────────────────────────────────────────────────────────

export async function recordFrqAttempt(
  questionId: string,
  apUnit: string,
  responseText: string,
  aiScore: number,
  feedback: string,
  matched: string[],
  missed: string[],
): Promise<void> {
  const userId = canPersist()
  if (!userId) return
  try {
    await supabase!.from('frq_attempts').insert({
      user_id: userId,
      question_id: questionId,
      ap_unit: apUnit,
      response_text: responseText,
      ai_score: aiScore,
      ai_feedback: feedback,
      matched_points: matched,
      missed_points: missed,
    })
    await updateStreak()
  } catch (err) {
    console.warn('recordFrqAttempt failed:', err)
  }
}
