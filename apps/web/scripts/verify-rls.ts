// Standalone verification: RLS actually blocks cross-user access.
// Run: npx tsx apps/web/scripts/verify-rls.ts
import { readFileSync } from 'node:fs'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

function loadEnv(): Record<string, string> {
  const txt = readFileSync(new URL('../.env', import.meta.url), 'utf8')
  const env: Record<string, string> = {}
  for (const line of txt.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (m) env[m[1]] = m[2].trim()
  }
  return env
}

function client(url: string, anon: string, key: string): SupabaseClient {
  return createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false, storageKey: key },
  })
}

const today = new Date().toISOString().slice(0, 10)

async function main() {
  const env = loadEnv()
  const url = env.VITE_SUPABASE_URL
  const anon = env.VITE_SUPABASE_ANON_KEY
  if (!url || !anon) { console.error('FAIL: missing credentials'); process.exit(1) }

  const clientA = client(url, anon, 'rls-A')
  const clientB = client(url, anon, 'rls-B')

  // Step 1: two independent anonymous identities
  const a = await clientA.auth.signInAnonymously()
  const b = await clientB.auth.signInAnonymously()
  if (a.error) { console.error('FAIL: clientA sign-in:', a.error.message); process.exit(1) }
  if (b.error) { console.error('FAIL: clientB sign-in:', b.error.message); process.exit(1) }
  const idA = a.data.user!.id
  const idB = b.data.user!.id
  console.log('[step1] idA =', idA)
  console.log('[step1] idB =', idB)
  console.log('[step1] different ids:', idA !== idB)

  // Step 2: clientA inserts a row into daily_activity
  const { data: inserted, error: insErr } = await clientA
    .from('daily_activity')
    .insert({ user_id: idA, date: today, questions_answered: 5 })
    .select()
  if (insErr) { console.error('FAIL step2 insert:', insErr.message); process.exit(1) }
  const rowId = inserted?.[0]?.id
  console.log('[step2] clientA inserted row id:', rowId, '| rows:', inserted?.length ?? 0)

  // Step 3: clientA reads it back
  const { data: readA } = await clientA.from('daily_activity').select('*').eq('id', rowId)
  console.log('[step3] clientA read-back rows:', readA?.length ?? 0, JSON.stringify(readA))

  // Step 4: clientB reads ALL daily_activity — must see zero
  const { data: readB, error: readBErr } = await clientB.from('daily_activity').select('*')
  console.log('[step4] clientB sees rows:', readB?.length ?? 0, '(expect 0)', readBErr ? `err=${readBErr.message}` : '')

  // Step 5: clientB tries to update clientA's row by id — must affect zero rows
  const { data: updB, error: updErr } = await clientB
    .from('daily_activity')
    .update({ questions_answered: 999 })
    .eq('id', rowId)
    .select()
  console.log('[step5] clientB update affected rows:', updB?.length ?? 0, '(expect 0)', updErr ? `err=${updErr.message}` : '')

  // Confirm the value is untouched (read as clientA)
  const { data: verify } = await clientA.from('daily_activity').select('questions_answered').eq('id', rowId)
  console.log('[verify] clientA row questions_answered still =', verify?.[0]?.questions_answered, '(expect 5)')

  const step4Pass = (readB?.length ?? -1) === 0
  const step5Pass = (updB?.length ?? -1) === 0 && verify?.[0]?.questions_answered === 5
  console.log('\nRLS RESULT:', step4Pass && step5Pass ? 'PASS' : 'FAIL',
    `(step4 cross-read blocked=${step4Pass}, step5 cross-write blocked=${step5Pass})`)
}

main().catch((e) => { console.error('UNCAUGHT:', e); process.exit(1) })
