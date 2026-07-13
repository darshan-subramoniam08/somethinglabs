// Standalone verification: anonymous auth produces a real, persisted user.
// Run: npx tsx apps/web/scripts/verify-auth.ts   (or: node apps/web/scripts/verify-auth.ts)
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

function loadEnv(): Record<string, string> {
  const txt = readFileSync(new URL('../.env', import.meta.url), 'utf8')
  const env: Record<string, string> = {}
  for (const line of txt.split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
    if (m) env[m[1]] = m[2].trim()
  }
  return env
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function main() {
  const env = loadEnv()
  const url = env.VITE_SUPABASE_URL
  const anon = env.VITE_SUPABASE_ANON_KEY
  console.log('[env] URL present:', !!url, '| anon key present:', !!anon)
  if (!url || !anon) { console.error('FAIL: missing credentials'); process.exit(1) }

  const supabase = createClient(url, anon, {
    auth: { persistSession: true, autoRefreshToken: false, storageKey: 'verify-auth' },
  })

  // Step 2: sign in anonymously
  const { data: signIn, error: signInErr } = await supabase.auth.signInAnonymously()
  if (signInErr) { console.error('FAIL step2 signInAnonymously:', signInErr.message); process.exit(1) }
  const id1 = signIn.user?.id
  console.log('[step2] signInAnonymously user.id =', id1)

  // Step 3: valid UUID?
  const validUuid = !!id1 && UUID_RE.test(id1)
  console.log('[step3] is valid UUID:', validUuid)
  if (!validUuid) { console.error('FAIL step3: not a valid UUID'); process.exit(1) }

  // Step 4: getSession returns the same id (in-process persistence)
  const { data: sess } = await supabase.auth.getSession()
  const id2 = sess.session?.user?.id
  console.log('[step4] getSession user.id  =', id2)
  console.log('[step4] same id as step2:', id1 === id2)
  console.log('[step4] is_anonymous (from session user):', sess.session?.user?.is_anonymous)

  // Step 5: admin verification via service role — requires a service role key.
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) {
    console.log('\n[step5] SERVICE ROLE KEY NOT PROVIDED.')
    console.log('[step5] Cannot query auth.users via admin API without it — refusing to fabricate.')
    console.log('[step5] STATUS: BLOCKED (steps 1-4 above completed).')
    return
  }
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } })
  const { data: adminUser, error: adminErr } = await admin.auth.admin.getUserById(id1!)
  if (adminErr) { console.error('FAIL step5 admin.getUserById:', adminErr.message); process.exit(1) }
  console.log('[step5] admin found user id:', adminUser.user?.id)
  console.log('[step5] is_anonymous:', adminUser.user?.is_anonymous)
}

main().catch((e) => { console.error('UNCAUGHT:', e); process.exit(1) })
