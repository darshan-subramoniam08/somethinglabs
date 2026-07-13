import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const env = (import.meta as any).env as Record<string, string> | undefined
const url = env?.VITE_SUPABASE_URL
const anonKey = env?.VITE_SUPABASE_ANON_KEY

// Null when credentials are absent (local dev, fresh clone) or invalid/placeholder.
// Every caller must check isSupabaseConfigured() and degrade gracefully — nothing
// here should ever throw or block the core simulation experience.
function makeClient(): SupabaseClient | null {
  if (!url || !anonKey) return null
  // Reject placeholder / malformed URLs so createClient never throws at import.
  if (!/^https?:\/\//.test(url)) return null
  try {
    return createClient(url, anonKey)
  } catch (err) {
    console.warn('Supabase client init failed:', err)
    return null
  }
}

export const supabase: SupabaseClient | null = makeClient()

export function isSupabaseConfigured(): boolean {
  return supabase !== null
}
