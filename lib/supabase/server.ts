import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient as createJsClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { supabaseAnonKey, supabaseUrl } from '@/lib/integrations'

const READINESS_TTL_MS = 60_000
let readiness: { ready: boolean; checkedAt: number } | null = null

/**
 * Supabase is "live" only when credentials exist AND the ranch schema
 * (supabase/migrations/001_init.sql) has been applied. Until whoever manages
 * the Supabase project applies it, the site runs on demonstration content and
 * never reads from or writes to the database. Set SUPABASE_DISABLED=true to
 * force demo mode even after the schema exists.
 */
export async function supabaseLive(): Promise<boolean> {
  const url = supabaseUrl()
  const key = supabaseAnonKey()
  if (!url || !key || process.env.SUPABASE_DISABLED === 'true') return false
  if (readiness && Date.now() - readiness.checkedAt < READINESS_TTL_MS) return readiness.ready

  let ready = false
  try {
    const probe = createJsClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(6000) }) } })
    const { error } = await probe.from('experiences').select('id', { head: true, count: 'exact' }).limit(1)
    ready = !error
  } catch {
    ready = false
  }
  readiness = { ready, checkedAt: Date.now() }
  return ready
}

/** Request-scoped client bound to the user's session. RLS applies. Returns null until Supabase is live. */
export async function createSupabaseServerClient() {
  if (!(await supabaseLive())) return null
  const cookieStore = await cookies()
  return createServerClient(supabaseUrl()!, supabaseAnonKey()!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from a Server Component; the proxy refreshes the session instead.
        }
      },
    },
  })
}

/** Service-role client for trusted server work (webhooks, inventory transactions). Never expose to the browser. */
export async function createSupabaseAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key || !(await supabaseLive())) return null
  return createJsClient(supabaseUrl()!, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
