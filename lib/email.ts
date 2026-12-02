import 'server-only'
import { Resend } from 'resend'
import { SITE_DOMAIN, siteConfig } from '@/lib/site'
import { createSupabaseAdminClient } from '@/lib/supabase/server'

const FROM = process.env.RESEND_FROM_EMAIL ?? `${siteConfig.name} <hello@${SITE_DOMAIN}>`
function escape(s: string) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}
function layout(heading: string, lines: string[]) {
  return `<div style="font-family:Arial,sans-serif;background:#f6f1e6;padding:24px;color:#1f2420"><div style="max-width:560px;margin:auto;background:#fbf8f1;border:1px solid #d9cfb9;padding:32px"><p style="color:#7a4e2d;font-size:12px;letter-spacing:2px">SPITTING MOOSE RANCH</p><h1 style="font-family:Georgia,serif;color:#2e4636;font-size:24px">${escape(heading)}</h1>${lines.map(l=>`<p style="font-size:15px;line-height:1.6">${escape(l)}</p>`).join('')}<p style="font-size:12px;color:#5b5a50;margin-top:28px">Powered by AURA Genesis® | Sentient Connect®</p></div></div>`
}
export type EmailTemplate = 'reservation_received' | 'reservation_confirmed' | 'order_reserved' | 'deposit_received' | 'inquiry_received' | 'teepee_waitlist' | 'staff_alert'
type Options = { to: string; template: EmailTemplate; subject: string; heading: string; lines: string[]; idempotencyKey?: string; inquiryId?: string }
type Receipt = { sent: boolean; reason?: string; providerId?: string; sentAt?: string }

/** Claim keyed deliveries in Postgres before contacting Resend. Concurrent retries never send twice. */
export async function sendEmail(opts: Options): Promise<Receipt> {
  const key = process.env.RESEND_API_KEY
  const db = await createSupabaseAdminClient()
  if (!key || !db) return { sent: false, reason: 'email_pending' }
  let logId: string | undefined
  try {
    const row = { channel: 'email', recipient: opts.to, template: opts.template, status: 'sending', inquiry_id: opts.inquiryId ?? null, idempotency_key: opts.idempotencyKey ?? null }
    const claim = await db.from('communications_log').insert(row).select('id').maybeSingle()
    if (claim.error?.code === '23505' && opts.idempotencyKey) {
      const { data: previous } = await db.from('communications_log').select('id,status,provider_id,sent_at').eq('idempotency_key', opts.idempotencyKey).maybeSingle()
      if (previous?.status === 'sent' || previous?.status === 'delivered') return { sent: true, providerId: previous.provider_id, sentAt: previous.sent_at }
      if (previous?.status !== 'failed') return { sent: false, reason: 'delivery_in_progress' }
      const retry = await db.from('communications_log').update({ status: 'sending', error_message: null }).eq('id', previous.id).eq('status', 'failed').select('id').maybeSingle()
      logId = retry.data?.id
    } else if (!claim.error) logId = claim.data?.id
    if (!logId) return { sent: false, reason: 'delivery_log_unavailable' }
    const { data, error } = await new Resend(key).emails.send({
      from: FROM, to: opts.to, subject: opts.subject, html: layout(opts.heading, opts.lines),
      text: [opts.heading, ...opts.lines, 'Powered by AURA Genesis® | Sentient Connect®'].join('\n\n'),
    }, opts.idempotencyKey ? { idempotencyKey: opts.idempotencyKey } : undefined)
    const sentAt = new Date().toISOString()
    const sent = !error && Boolean(data?.id)
    await db.from('communications_log').update({ status: sent ? 'sent' : 'failed', provider_id: data?.id ?? null, sent_at: sent ? sentAt : null, error_message: error?.message?.slice(0, 500) ?? null }).eq('id', logId)
    return { sent, providerId: data?.id, sentAt: sent ? sentAt : undefined }
  } catch {
    // An interrupted provider request has an unknown outcome. Retain the claim so a retry cannot duplicate it.
    return { sent: false, reason: 'delivery_pending' }
  }
}
export function staffEmail() {
  const value = process.env.RANCH_STAFF_EMAIL?.trim()
  return value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null
}
