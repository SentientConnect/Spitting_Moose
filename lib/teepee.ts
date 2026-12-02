export const TEEPEE_SLUG = 'teepee-retreat'
export const TEEPEE_TITLE = 'Under the Stars — Pondside Teepee Retreat'
export const TEEPEE_PATH = `/experiences/${TEEPEE_SLUG}`

export const TEEPEE_DISCLAIMER =
  'All images are conceptual renderings. This experience is in development and subject to feasibility, permitting and applicable approvals. No opening date, pricing or final amenities have been set.'

export const seasonOptions = [
  { value: 'spring', label: 'Spring' },
  { value: 'summer', label: 'Summer' },
  { value: 'fall', label: 'Fall' },
  { value: 'winter', label: 'Winter' },
  { value: 'flexible', label: 'Flexible' },
] as const

export const stayOptions = [
  { value: '1_night', label: '1 night', nights: 1 },
  { value: '2_nights', label: '2 nights', nights: 2 },
  { value: '3_4_nights', label: '3–4 nights', nights: 3.5 },
  { value: '5_plus_nights', label: '5+ nights', nights: 5 },
] as const

/** Midpoints are used only for indicative demand modelling, never as a quoted price. */
export const budgetOptions = [
  { value: 'under_200', label: 'Under $200 / night', midpoint: 150 },
  { value: '200_350', label: '$200–$350 / night', midpoint: 275 },
  { value: '350_500', label: '$350–$500 / night', midpoint: 425 },
  { value: '500_plus', label: '$500+ / night', midpoint: 550 },
] as const

export type Season = (typeof seasonOptions)[number]['value']
export type StayLength = (typeof stayOptions)[number]['value']
export type BudgetBand = (typeof budgetOptions)[number]['value']

export const seasonValues = seasonOptions.map((o) => o.value) as [Season, ...Season[]]
export const stayValues = stayOptions.map((o) => o.value) as [StayLength, ...StayLength[]]
export const budgetValues = budgetOptions.map((o) => o.value) as [BudgetBand, ...BudgetBand[]]

export const optionLabel = (options: readonly { value: string; label: string }[], value: string | null | undefined) =>
  options.find((o) => o.value === value)?.label ?? '—'

export type TeepeeLead = {
  name: string
  email: string
  phone: string | null
  guests: number
  preferred_season: Season
  stay_length: StayLength
  budget_band: BudgetBand | null
  launch_updates: boolean
  notified_at: string | null
  created_at: string
}

export function teepeeStats(leads: TeepeeLead[]) {
  const count = (key: 'preferred_season' | 'stay_length', options: readonly { value: string; label: string }[]) =>
    options.map((o) => ({ label: o.label, count: leads.filter((l) => l[key] === o.value).length }))

  let potentialRevenue = 0
  let budgetResponses = 0
  for (const lead of leads) {
    const budget = budgetOptions.find((b) => b.value === lead.budget_band)
    const stay = stayOptions.find((s) => s.value === lead.stay_length)
    if (!budget || !stay) continue
    budgetResponses += 1
    potentialRevenue += budget.midpoint * stay.nights
  }

  return {
    registrations: leads.length,
    guests: leads.reduce((sum, l) => sum + l.guests, 0),
    launchReady: leads.filter((l) => l.launch_updates && !l.notified_at).length,
    bySeason: count('preferred_season', seasonOptions),
    byStay: count('stay_length', stayOptions),
    byBudget: budgetOptions.map((o) => ({ label: o.label, count: leads.filter((l) => l.budget_band === o.value).length })),
    budgetResponses,
    potentialRevenue,
  }
}
