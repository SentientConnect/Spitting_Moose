import 'server-only'
import { createHash, randomUUID } from 'node:crypto'
import { createSupabaseAdminClient } from '@/lib/supabase/server'
import { sendEmail, staffEmail } from '@/lib/email'

type Inquiry = { id?: string; source: 'contact' | 'concierge' | 'group'; name: string; email: string; phone?: string | null; topic?: string | null; message: string; consent?: boolean }

/** One durable lead and provider idempotency key per identical inquiry per day. */
export async function saveInquiry(input: Inquiry) {
  const db = await createSupabaseAdminClient()
  if (!db) return { recorded: false, emailSent: false, error: 'The ranch’s inquiry system is temporarily unavailable. Please try again shortly.' }
  const row = {
    id: input.id ?? randomUUID(), source: input.source, name: input.name.trim(),
    email: input.email.trim().toLowerCase(), phone: input.phone?.trim() || null,
    topic: input.topic?.trim() || null, message: input.message.trim(),
    contact_consent_at: input.consent ? new Date().toISOString() : null,
  }
  const normalized = [row.source, row.name.toLowerCase(), row.email, row.phone?.replace(/\D/g, ''), row.topic, row.message.toLowerCase().replace(/\s+/g, ' '), new Date().toISOString().slice(0, 10)]
  const dedupe_key = createHash('sha256').update(JSON.stringify(normalized)).digest('hex')
  const { data: created, error } = await db.from('inquiries').insert({ ...row, dedupe_key }).select('id').maybeSingle()
  let id = created?.id as string | undefined
  if (error?.code === '23505') {
    const { data: existing } = await db.from('inquiries').select('id, email, dedupe_key').or(`id.eq.${row.id},dedupe_key.eq.${dedupe_key}`).maybeSingle()
    if (existing?.email === row.email && existing?.dedupe_key === dedupe_key) id = existing.id
  }
  if (!id) return { recorded: false, emailSent: false, error: 'We could not save your inquiry. Please try again.' }
  const firstName = row.name.split(/\s+/)[0]
  const receipt = await sendEmail({
    to: row.email, template: 'inquiry_received', inquiryId: id, idempotencyKey: `inquiry-confirmation-${id}`,
    subject: 'We’ve received your inquiry — Spitting Moose Ranch', heading: `Hi ${firstName},`,
    lines: ['Thank you for connecting with Spitting Moose Ranch!', 'We’ve received your information, and someone from our team will reach out shortly to discuss your needs.', 'We look forward to connecting with you.', 'The Spitting Moose Ranch Team'],
  })
  const delivery = db.from('inquiries').update({ email_status: receipt.sent ? 'sent' : 'pending', ...(receipt.sent ? { email_sent_at: receipt.sentAt, email_provider_id: receipt.providerId } : {}) }).eq('id', id)
  await (receipt.sent ? delivery : delivery.neq('email_status', 'sent'))
  const staff = staffEmail()
  if (staff) await sendEmail({ to: staff, template: 'staff_alert', inquiryId: id, idempotencyKey: `inquiry-staff-${id}`, subject: 'New AURA ranch inquiry', heading: 'New ranch inquiry', lines: [row.name, row.email, row.phone ?? '', row.topic ?? '', row.message] })
  return { recorded: true, emailSent: receipt.sent }
}
