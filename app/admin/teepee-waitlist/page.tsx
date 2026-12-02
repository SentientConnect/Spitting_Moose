import { Download } from 'lucide-react'
import { AdminTable } from '@/components/admin/admin-table'
import { LaunchNoticeForm } from '@/components/teepee/launch-notice-form'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/auth'
import { budgetOptions, optionLabel, seasonOptions, stayOptions } from '@/lib/teepee'
import { loadTeepeeWaitlist, summarize } from '@/lib/teepee-admin'
import { cn } from '@/lib/utils'

const usd = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function Breakdown({ title, items, total }: { title: string; items: { label: string; count: number }[]; total: number }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3 rounded-sm border border-border bg-card p-4">
      <h3 className="font-medium">{title}</h3>
      <ul className="flex flex-col gap-2.5">
        {items.map((i) => {
          const pct = total ? Math.round((i.count / total) * 100) : 0
          return (
            <li key={i.label} className="flex flex-col gap-1 text-sm">
              <div className="flex justify-between gap-3">
                <span>{i.label}</span>
                <span className="tabular-nums text-muted-foreground">{i.count} · {pct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default async function TeepeeWaitlistAdmin() {
  const access = await requireAdmin()
  const { rows, error } = access.mode === 'live' ? await loadTeepeeWaitlist() : { rows: [], error: false }
  const s = summarize(rows)

  const stats = [
    { label: 'Registrations', value: String(s.total) },
    { label: 'Prospective guests', value: String(s.guests) },
    { label: 'Opted in to launch news', value: String(s.optedIn) },
    { label: 'Indicative stay revenue', value: usd(s.indicativeRevenue) },
  ]

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-medium text-primary">Teepee Retreat Waitlist</h1>
          <p className="text-muted-foreground">Demand validation for the proposed pondside retreat. No payments are collected.</p>
        </div>
        <a href="/admin/teepee-waitlist/export" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 gap-2')}>
          <Download className="size-4" aria-hidden />
          Export CSV
        </a>
      </div>

      {error && <p role="alert" className="text-sm text-destructive">Could not load the waitlist. Check that migration 002_teepee_waitlist.sql has been applied.</p>}

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((st) => (
          <div key={st.label} className="flex flex-col gap-1 rounded-sm border border-border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{st.label}</dt>
            <dd className="font-serif text-3xl font-medium tabular-nums text-primary">{st.value}</dd>
          </div>
        ))}
      </dl>
      <p className="-mt-3 text-xs leading-relaxed text-muted-foreground">
        Indicative revenue multiplies each budget band&apos;s midpoint by the requested nights, across the {s.budgeted} registrant{s.budgeted === 1 ? '' : 's'} who shared a budget. It is a demand signal, not a forecast or a price.
      </p>

      <div className="grid gap-3 md:grid-cols-3">
        <Breakdown title="Seasonal demand" items={s.seasons} total={s.total} />
        <Breakdown title="Preferred stay" items={s.stays} total={s.total} />
        <Breakdown title="Nightly budget" items={s.budgets} total={s.budgeted} />
      </div>

      <section aria-labelledby="regs" className="flex flex-col gap-3">
        <h2 id="regs" className="text-2xl font-medium text-primary">Registrations</h2>
        <AdminTable
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'guests', label: 'Guests' },
            { key: 'season', label: 'Season' },
            { key: 'stay', label: 'Stay' },
            { key: 'budget', label: 'Budget' },
            { key: 'updates', label: 'Updates' },
            { key: 'created', label: 'Joined' },
          ]}
          rows={rows.map((r) => ({
            name: `${r.name} · ${r.email}${r.phone ? ` · ${r.phone}` : ''}`,
            guests: String(r.guests),
            season: optionLabel(seasonOptions, r.preferred_season),
            stay: optionLabel(stayOptions, r.stay_length),
            budget: r.budget_band ? optionLabel(budgetOptions, r.budget_band) : '—',
            updates: !r.launch_updates ? 'Opted out' : r.notified_at ? 'Notified' : 'Awaiting',
            created: new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          }))}
          empty={access.mode === 'demo' ? 'Live registrations appear here once Supabase is connected and the migration is applied.' : 'No registrations yet.'}
        />
      </section>

      <section aria-labelledby="notify" className="flex flex-col gap-3 rounded-sm border border-border bg-card p-5">
        <h2 id="notify" className="text-2xl font-medium text-primary">Launch notifications</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sends one email to each registrant who opted in and has not been notified yet ({s.awaitingNotice} waiting). Avoid promising dates or prices until they are confirmed.
        </p>
        <LaunchNoticeForm recipients={s.awaitingNotice} />
      </section>
    </>
  )
}
