import 'server-only'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient, supabaseLive } from '@/lib/supabase/server'

export type Role = 'customer' | 'staff' | 'admin'

export async function getSessionUser() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  if (!data.user) return null
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name, phone, marketing_email_consent, sms_consent')
    .eq('id', data.user.id)
    .maybeSingle()
  return {
    id: data.user.id,
    email: data.user.email ?? '',
    role: (profile?.role ?? 'customer') as Role,
    fullName: (profile?.full_name as string | null) ?? null,
    phone: (profile?.phone as string | null) ?? null,
    marketingEmailConsent: Boolean(profile?.marketing_email_consent),
    smsConsent: Boolean(profile?.sms_consent),
  }
}

export type AdminAccess =
  | { mode: 'demo' }
  | { mode: 'live'; user: NonNullable<Awaited<ReturnType<typeof getSessionUser>>> }

/**
 * Protects every admin route. When Supabase is not connected there is no real
 * data to protect, so the dashboard renders read-only demonstration content.
 * Once connected, only staff/admin roles get through.
 */
export async function requireAdmin(): Promise<AdminAccess> {
  if (!(await supabaseLive())) return { mode: 'demo' }
  const user = await getSessionUser()
  if (!user) redirect('/account/sign-in?next=/admin')
  if (user.role !== 'admin' && user.role !== 'staff') redirect('/account?error=forbidden')
  return { mode: 'live', user }
}

/** For server actions: throws instead of redirecting. */
export async function assertAdminAction() {
  if (!(await supabaseLive())) return { ok: false as const, reason: 'pending' as const }
  const user = await getSessionUser()
  if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
    return { ok: false as const, reason: 'forbidden' as const }
  }
  return { ok: true as const, user }
}
