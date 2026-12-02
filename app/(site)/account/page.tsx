import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { signOut } from '@/app/actions/account'
import { PendingNotice } from '@/components/site/notices'
import { Button, buttonVariants } from '@/components/ui/button'
import { getSessionUser } from '@/lib/auth'
import { money } from '@/lib/format'
import { createSupabaseServerClient, supabaseLive } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'My account', robots: { index: false } }

type Row = Record<string, string | number | null>

function Panel({ title, rows, empty, render }: { title: string; rows: Row[]; empty: string; render: (r: Row) => React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-sm border border-border bg-card p-5">
      <h2 className="text-2xl font-medium text-primary">{title}</h2>
      {rows.length ? <ul className="flex flex-col divide-y divide-border">{rows.map((r, i) => <li key={i} className="py-3">{render(r)}</li>)}</ul> : <p className="text-sm text-muted-foreground">{empty}</p>}
    </section>
  )
}

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  if (!(await supabaseLive())) {
    return (
      <section className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-14">
        <h1 className="text-4xl font-medium text-primary">Your ranch account</h1>
        <PendingNotice title="Customer portal pending">
          Once Supabase is connected, guests can see bookings, meat-share orders and balances, signed waivers, pickup windows and communication preferences here.
        </PendingNotice>
        <Link href="/experiences" className={buttonVariants({ className: 'h-12 self-start px-5' })}>
          Browse experiences
        </Link>
      </section>
    )
  }

  const user = await getSessionUser()
  if (!user) redirect('/account/sign-in?next=/account')
  const supabase = (await createSupabaseServerClient())!

  const [resQ, ordQ, wav] = await Promise.all([
    supabase.from('reservations').select('preferred_date, party_size, status, experiences(title)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
    supabase.from('orders').select('quantity, status, deposit_cents, final_total_cents, amount_paid_cents, meat_products(title)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
    supabase.from('waivers').select('experience_slug, participant_name, signed_at').eq('user_id', user.id).order('signed_at', { ascending: false }).limit(20),
  ])
  const title = (rel: unknown) => (Array.isArray(rel) ? rel[0]?.title : (rel as { title?: string } | null)?.title) ?? 'Item'
  const res = { data: (resQ.data ?? []).map((r) => ({ ...r, experiences: null, experience_title: title(r.experiences) })) }
  const ord = {
    data: (ordQ.data ?? []).map((o) => ({
      ...o,
      meat_products: null,
      product_title: title(o.meat_products),
      balance_due_cents: o.final_total_cents != null ? Math.max(0, o.final_total_cents - o.amount_paid_cents) : null,
      pickup_window: null,
    })),
  }

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="eyebrow text-accent">Your account</p>
          <h1 className="text-4xl font-medium text-primary">Howdy, {user.fullName ?? user.email}</h1>
        </div>
        <form action={signOut}>
          <Button variant="outline" className="h-11">Sign out</Button>
        </form>
      </div>
      {error === 'forbidden' && <PendingNotice title="Staff only">That area is limited to ranch staff.</PendingNotice>}
      <Panel
        title="Experiences"
        rows={(res.data ?? []) as Row[]}
        empty="No experience requests yet."
        render={(r) => (
          <div className="flex justify-between gap-4 text-sm">
            <span className="font-medium">{r.experience_title} · {r.party_size} guests{r.preferred_date ? ` · ${r.preferred_date}` : ''}</span>
            <span className="capitalize text-muted-foreground">{String(r.status).replace('_', ' ')}</span>
          </div>
        )}
      />
      <Panel
        title="Meat shares"
        rows={(ord.data ?? []) as Row[]}
        empty="No meat-share orders yet."
        render={(r) => (
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex justify-between gap-4">
              <span className="font-medium">{r.product_title} × {r.quantity}</span>
              <span className="capitalize text-muted-foreground">{String(r.status).replaceAll('_', ' ')}</span>
            </div>
            <span className="text-muted-foreground">
              Deposit {money(r.deposit_cents as number)}
              {r.final_total_cents != null ? ` · Final ${money(r.final_total_cents as number)} · Balance ${money(r.balance_due_cents as number)}` : ' · Final price pending hanging weight'}
              {r.pickup_window ? ` · Pickup ${r.pickup_window}` : ''}
            </span>
          </div>
        )}
      />
      <Panel
        title="Signed waivers"
        rows={(wav.data ?? []) as Row[]}
        empty="No waivers on file."
        render={(r) => (
          <p className="text-sm">
            {r.participant_name} · {r.experience_slug} · {new Date(String(r.signed_at)).toLocaleDateString()}
          </p>
        )}
      />
    </section>
  )
}
