import 'server-only'
import { getExperiences, getKnowledge, getMeatProducts } from '@/lib/data'
import { available, money } from '@/lib/format'

export type AdminColumn = { key: string; label: string }
export type AdminSection = {
  slug: string
  title: string
  description: string
  table: string
  select: string
  order: string
  columns: AdminColumn[]
  format?: (row: Record<string, unknown>) => Record<string, string>
  demoRows?: () => Promise<Record<string, string>[]>
}

const date = (v: unknown) => (v ? new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—')
const label = (v: unknown) => String(v ?? '—').replaceAll('_', ' ')

export const adminSections: AdminSection[] = [
  {
    slug: 'reservations',
    title: 'Reservations',
    description: 'Experience requests, confirmations and payments.',
    table: 'reservations',
    select: 'contact_name, contact_email, party_size, preferred_date, status, amount_due_cents, amount_paid_cents, created_at',
    order: 'created_at',
    columns: [
      { key: 'contact_name', label: 'Guest' },
      { key: 'party_size', label: 'Party' },
      { key: 'preferred_date', label: 'Date' },
      { key: 'status', label: 'Status' },
      { key: 'paid', label: 'Paid / due' },
    ],
    format: (r) => ({
      contact_name: `${r.contact_name} · ${r.contact_email}`,
      party_size: String(r.party_size),
      preferred_date: date(r.preferred_date),
      status: label(r.status),
      paid: `${money(r.amount_paid_cents as number)} / ${money(r.amount_due_cents as number)}`,
    }),
  },
  {
    slug: 'orders',
    title: 'Meat-share orders',
    description: 'Deposits, final hanging weights and balances.',
    table: 'orders',
    select: 'contact_name, quantity, status, deposit_cents, final_hanging_weight_lbs, final_total_cents, amount_paid_cents, created_at',
    order: 'created_at',
    columns: [
      { key: 'contact_name', label: 'Customer' },
      { key: 'quantity', label: 'Qty' },
      { key: 'status', label: 'Status' },
      { key: 'weight', label: 'Hanging wt.' },
      { key: 'balance', label: 'Balance' },
    ],
    format: (r) => ({
      contact_name: String(r.contact_name),
      quantity: String(r.quantity),
      status: label(r.status),
      weight: r.final_hanging_weight_lbs ? `${r.final_hanging_weight_lbs} lb` : 'Pending',
      balance: r.final_total_cents != null ? money((r.final_total_cents as number) - (r.amount_paid_cents as number)) : 'Pending',
    }),
  },
  {
    slug: 'inventory',
    title: 'Meat inventory',
    description: 'Shares available, reserved and per-pound pricing.',
    table: 'meat_products',
    select: 'title, inventory_total, inventory_reserved, price_per_lb_cents, deposit_cents, status',
    order: 'title',
    columns: [
      { key: 'title', label: 'Product' },
      { key: 'left', label: 'Available' },
      { key: 'price', label: 'Per lb' },
      { key: 'deposit', label: 'Deposit' },
      { key: 'status', label: 'Status' },
    ],
    format: (r) => ({
      title: String(r.title),
      left: `${(r.inventory_total as number) - (r.inventory_reserved as number)} of ${r.inventory_total}`,
      price: money(r.price_per_lb_cents as number, true),
      deposit: money(r.deposit_cents as number),
      status: label(r.status),
    }),
    demoRows: async () =>
      (await getMeatProducts()).map((p) => ({
        title: p.title,
        left: `${available(p)} of ${p.inventoryTotal}`,
        price: money(p.pricePerLbCents, true),
        deposit: money(p.depositCents),
        status: p.status,
      })),
  },
  {
    slug: 'experiences',
    title: 'Experiences',
    description: 'Listings, capacity and booking mode.',
    table: 'experiences',
    select: 'title, category, capacity_min, capacity_max, price_cents, availability, status',
    order: 'title',
    columns: [
      { key: 'title', label: 'Experience' },
      { key: 'category', label: 'Category' },
      { key: 'capacity', label: 'Capacity' },
      { key: 'price', label: 'Price' },
      { key: 'status', label: 'Status' },
    ],
    format: (r) => ({
      title: String(r.title),
      category: label(r.category),
      capacity: `${r.capacity_min}–${r.capacity_max}`,
      price: r.price_cents != null ? money(r.price_cents as number) : 'Inquire',
      status: label(r.status),
    }),
    demoRows: async () =>
      (await getExperiences()).map((e) => ({
        title: e.title,
        category: label(e.category),
        capacity: `${e.capacityMin}–${e.capacityMax}`,
        price: e.priceCents != null ? money(e.priceCents) : 'Inquire',
        status: e.status,
      })),
  },
  {
    // Rendered by the dedicated app/admin/teepee-waitlist page; this entry drives the nav and overview.
    slug: 'teepee-waitlist',
    title: 'Teepee Retreat Waitlist',
    description: 'Registrations, seasonal demand, CSV export and launch notices.',
    table: 'teepee_waitlist',
    select: 'name, email, guests, preferred_season, created_at',
    order: 'created_at',
    columns: [],
  },
  {
    slug: 'waivers',
    title: 'Waivers',
    description: 'Signed participant waivers.',
    table: 'waivers',
    select: 'participant_name, guardian_name, experience_slug, waiver_version, signed_at',
    order: 'signed_at',
    columns: [
      { key: 'participant_name', label: 'Participant' },
      { key: 'guardian_name', label: 'Guardian' },
      { key: 'experience_slug', label: 'Experience' },
      { key: 'signed_at', label: 'Signed' },
    ],
    format: (r) => ({
      participant_name: String(r.participant_name),
      guardian_name: String(r.guardian_name ?? '—'),
      experience_slug: String(r.experience_slug),
      signed_at: date(r.signed_at),
    }),
  },
  {
    slug: 'inquiries',
    title: 'Inquiries',
    description: 'Contact form, group requests and concierge escalations.',
    table: 'inquiries',
    select: 'name, email, phone, message, source, topic, status, email_status, created_at',
    order: 'created_at',
    columns: [
      { key: 'name', label: 'From' },
      { key: 'source', label: 'Source' },
      { key: 'topic', label: 'Topic' },
      { key: 'phone', label: 'Phone' },
      { key: 'message', label: 'Inquiry details' },
      { key: 'email_status', label: 'Confirmation' },
      { key: 'status', label: 'Status' },
      { key: 'created_at', label: 'Received' },
    ],
    format: (r) => ({
      name: `${r.name} · ${r.email}`,
      source: label(r.source),
      topic: String(r.topic ?? '—'),
      phone: String(r.phone ?? '—'),
      message: String(r.message ?? ''),
      email_status: label(r.email_status),
      status: label(r.status),
      created_at: date(r.created_at),
    }),
  },
  {
    slug: 'subscribers',
    title: 'Subscribers',
    description: 'Ranch letter list with recorded consent.',
    table: 'subscribers',
    select: 'email, consented_at, unsubscribed_at',
    order: 'consented_at',
    columns: [
      { key: 'email', label: 'Email' },
      { key: 'consented_at', label: 'Consented' },
      { key: 'state', label: 'State' },
    ],
    format: (r) => ({ email: String(r.email), consented_at: date(r.consented_at), state: r.unsubscribed_at ? 'Unsubscribed' : 'Active' }),
  },
  {
    slug: 'communications',
    title: 'Communications',
    description: 'Every transactional email and SMS sent.',
    table: 'communications_log',
    select: 'channel, recipient, template, status, created_at',
    order: 'created_at',
    columns: [
      { key: 'channel', label: 'Channel' },
      { key: 'recipient', label: 'To' },
      { key: 'template', label: 'Template' },
      { key: 'status', label: 'Status' },
      { key: 'created_at', label: 'Sent' },
    ],
    format: (r) => ({
      channel: String(r.channel).toUpperCase(),
      recipient: String(r.recipient),
      template: label(r.template),
      status: label(r.status),
      created_at: date(r.created_at),
    }),
  },
  {
    slug: 'concierge',
    title: 'Concierge knowledge',
    description: 'Verified answers the AI concierge is allowed to use.',
    table: 'knowledge_entries',
    select: 'question, answer, verified',
    order: 'question',
    columns: [
      { key: 'question', label: 'Question' },
      { key: 'answer', label: 'Answer' },
      { key: 'verified', label: 'Verified' },
    ],
    format: (r) => ({ question: String(r.question), answer: String(r.answer), verified: r.verified ? 'Yes' : 'No — hidden from concierge' }),
    demoRows: async () =>
      (await getKnowledge()).map((k) => ({ question: k.question, answer: k.answer, verified: k.verified ? 'Yes' : 'No — hidden from concierge' })),
  },
]

export function getAdminSection(slug: string) {
  return adminSections.find((s) => s.slug === slug)
}
