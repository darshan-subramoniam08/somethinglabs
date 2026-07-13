import { supabase, isSupabaseConfigured } from './client'

// Resolves (or silently creates) a stable anonymous identity. Returns null when
// Supabase isn't configured or the sign-in fails (e.g. blocked school network) —
// callers treat null as "no persistence" and continue normally.
export async function ensureAnonymousSession(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null

  try {
    const { data: { session } } = await supabase!.auth.getSession()
    if (session?.user?.id) return session.user.id

    const { data, error } = await supabase!.auth.signInAnonymously()
    if (error) {
      console.warn('Anonymous sign-in failed:', error.message)
      return null
    }
    return data.user?.id ?? null
  } catch (err) {
    console.warn('Anonymous session bootstrap failed:', err)
    return null
  }
}
