import 'server-only'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { budgetOptions, seasonOptions, stayOptions } from '@/lib/teepee'

export type TeepeeRow = {
  id: string
  name: string
  email: string
  phone: string | null
  guests: number
  preferred_season: string
  stay_length: string
  budget_band: string | null
  launch_updates: boolean
  notified_at: string | null
  created_at: string
}

export const TEEPEE_COLUMNS =
  'id, name, email, phone, guests, preferred_season, stay_length, budget_band, launch_updates, notified_at, created_at'

/** Reads run as the signed-in staff user, so RLS (`is_staff()`) still applies. */
export async function loadTeepeeWaitlist(): Promise<{ rows: TeepeeRow[]; error: boolean }> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { rows: [], error: false }
  const { data, error } = await supabase.from('teepee_waitlist').select(TEEPEE_COLUMNS).order('created_at', { ascending: false }).limit(5000)
  return { rows: (data ?? []) as TeepeeRow[], error: Boolean(error) }
}

export function summarize(rows: TeepeeRow[]) {
  const count = <T extends { value: string }>(options: readonly T[], key: 'preferred_season' | 'stay_length' | 'budget_band') =>
    options.map((o) => ({ ...o, count: rows.filter((r) => r[key] === o.value).length }))

  let revenue = 0
  let budgeted = 0
  for (const r of rows) {
    const band = budgetOptions.find((b) => b.value === r.budget_band)
    const stay = stayOptions.find((s) => s.value === r.stay_length)
    if (band && stay) {
      revenue += band.midpoint * stay.nights
      budgeted++
    }
  }

  return {
    total: rows.length,
    guests: rows.reduce((n, r) => n + r.guests, 0),
    optedIn: rows.filter((r) => r.launch_updates).length,
    awaitingNotice: rows.filter((r) => r.launch_updates && !r.notified_at).length,
    seasons: count(seasonOptions, 'preferred_season'),
    stays: count(stayOptions, 'stay_length'),
    budgets: count(budgetOptions, 'budget_band'),
    indicativeRevenue: Math.round(revenue),
    budgeted,
  }
}
