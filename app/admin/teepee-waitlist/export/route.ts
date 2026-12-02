import { assertAdminAction } from '@/lib/auth'
import { loadTeepeeWaitlist } from '@/lib/teepee-admin'
import { budgetOptions, optionLabel, seasonOptions, stayOptions } from '@/lib/teepee'

/** Quotes every cell and neutralises spreadsheet formula injection. */
function cell(value: unknown) {
  let s = value == null ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replaceAll('"', '""')}"`
}

export async function GET() {
  const access = await assertAdminAction()
  if (!access.ok && access.reason === 'forbidden') return new Response('Forbidden', { status: 403 })

  const { rows } = access.ok ? await loadTeepeeWaitlist() : { rows: [] }
  const header = ['Registered', 'Name', 'Email', 'Phone', 'Guests', 'Preferred season', 'Length of stay', 'Nightly budget', 'Launch updates', 'Notified']
  const lines = rows.map((r) =>
    [
      r.created_at,
      r.name,
      r.email,
      r.phone,
      r.guests,
      optionLabel(seasonOptions, r.preferred_season),
      optionLabel(stayOptions, r.stay_length),
      r.budget_band ? optionLabel(budgetOptions, r.budget_band) : '',
      r.launch_updates ? 'Yes' : 'No',
      r.notified_at ?? '',
    ]
      .map(cell)
      .join(','),
  )
  const csv = [header.map(cell).join(','), ...lines].join('\r\n')
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="teepee-waitlist-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
