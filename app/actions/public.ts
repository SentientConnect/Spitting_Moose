'use server'

import { headers } from 'next/headers'
import { getSessionUser } from '@/lib/auth'
import { getExperience, getMeatProduct } from '@/lib/data'
import { sendEmail, staffEmail } from '@/lib/email'
import { saveInquiry } from '@/lib/inquiries'
import { createHash } from 'node:crypto'
import { estimateRange, money } from '@/lib/format'
import { integrations, pendingMessage } from '@/lib/integrations'
import { absoluteUrl } from '@/lib/site'
import { getStripe } from '@/lib/stripe'
import { TEEPEE_TITLE } from '@/lib/teepee'
import { createSupabaseAdminClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/types'
import {
  formToObject,
  inquirySchema,
  isBot,
  meatReservationSchema,
  newsletterSchema,
  reservationSchema,
  teepeeWaitlistSchema,
  waitlistSchema,
  waiverSchema,
} from '@/lib/validation'

const WAIVER_VERSION = 'draft-2026-11'
const NEWSLETTER_CONSENT =
  'I agree to receive occasional emails from Spitting Moose Ranch. I can unsubscribe at any time.'

function invalid(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }): ActionResult {
  return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors: error.flatten().fieldErrors }
}

const thanks: ActionResult = { status: 'success', message: 'Thank you — received.' }

export async function subscribeNewsletter(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = newsletterSchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const db = await createSupabaseAdminClient()
  if (!db) return { status: 'pending', message: pendingMessage('Supabase') }
  const { error } = await db
    .from('subscribers')
    .upsert(
      { email: parsed.data.email, consent_text: NEWSLETTER_CONSENT, consented_at: new Date().toISOString(), unsubscribed_at: null },
      { onConflict: 'email' },
    )
  if (error) return { status: 'error', message: 'We could not save that right now. Please try again shortly.' }
  return { status: 'success', message: 'You are on the list. Watch your inbox for the next ranch letter.' }
}

export async function submitInquiry(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = inquirySchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const source = fd.get('source') === 'concierge' ? 'concierge' : fd.get('source') === 'group' ? 'group' : 'contact'
  const result = await saveInquiry({ ...parsed.data, source })
  if (!result.recorded) return { status: 'error', message: result.error ?? 'Please try again shortly.' }
  return { status: 'success', message: result.emailSent ? 'Message received. Your confirmation email is on its way, and the ranch team will follow up.' : 'Message received. The ranch team will follow up. Your confirmation email is pending.' }
}

export async function joinWaitlist(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = waitlistSchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const db = await createSupabaseAdminClient()
  if (!db) return { status: 'pending', message: pendingMessage('Supabase') }
  const { error } = await db.from('waitlist').insert({
    kind: parsed.data.kind,
    item_slug: parsed.data.itemSlug,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
  })
  if (error) return { status: 'error', message: 'Could not join the waitlist. Please try again.' }
  return { status: 'success', message: 'You are on the waitlist. We will email you if a spot opens.' }
}

export async function joinTeepeeWaitlist(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = teepeeWaitlistSchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const input = parsed.data

  const db = await createSupabaseAdminClient()
  if (!db) {
    return {
      status: 'pending',
      message: 'Your details look good, but the waitlist database is not connected yet, so nothing was saved. Please try again soon.',
    }
  }

  // Re-registering with the same email updates preferences rather than creating duplicates.
  const { error } = await db.from('teepee_waitlist').upsert(
    {
      name: input.name,
      email: input.email,
      phone: input.phone,
      guests: input.guests,
      preferred_season: input.preferredSeason,
      stay_length: input.stayLength,
      budget_band: input.budgetBand,
      launch_updates: input.launchUpdates,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'email' },
  )
  if (error) {
    console.error('[teepee-waitlist] insert', error.message)
    return { status: 'error', message: 'We could not add you to the waitlist right now. Please try again shortly.' }
  }

  await sendEmail({
    to: input.email,
    template: 'teepee_waitlist',
    idempotencyKey: `teepee-waitlist-${createHash('sha256').update(input.email.toLowerCase()).digest('hex')}`,
    subject: 'You are on the Pondside Teepee Retreat waitlist',
    heading: `Thanks, ${input.name.split(' ')[0]}`,
    lines: [
      `We have noted your interest in ${TEEPEE_TITLE} for ${input.guests} guest${input.guests > 1 ? 's' : ''}.`,
      'This experience is still in development and subject to feasibility and applicable approvals. No opening date or pricing has been set, and no payment is required.',
      input.launchUpdates
        ? 'We will email you if and when it moves forward.'
        : 'You opted out of launch updates. Reply to this email any time if you change your mind.',
    ],
  })
  const staff = staffEmail()
  if (staff) {
    await sendEmail({
      to: staff,
      template: 'staff_alert',
      idempotencyKey: `teepee-staff-${createHash('sha256').update(input.email.toLowerCase()).digest('hex')}`,
      subject: `Teepee retreat waitlist: ${input.name}`,
      heading: 'New teepee retreat waitlist registration',
      lines: [`${input.name} <${input.email}>`, `${input.guests} guest(s) · ${input.preferredSeason} · ${input.stayLength.replaceAll('_', ' ')}`],
    })
  }

  return {
    status: 'success',
    message: input.launchUpdates ? 'You are on the waitlist. We will email you as plans develop — no payment is required.' : 'Your interest is recorded. You opted out of launch updates — no payment is required.',
  }
}

export async function requestReservation(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = reservationSchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const input = parsed.data

  const experience = await getExperience(input.experienceSlug)
  if (!experience) return { status: 'error', message: 'That experience is no longer available.' }
  if (input.partySize < experience.capacityMin || input.partySize > experience.capacityMax) {
    return {
      status: 'error',
      message: `This experience takes ${experience.capacityMin}–${experience.capacityMax} guests.`,
      fieldErrors: { partySize: [`Choose between ${experience.capacityMin} and ${experience.capacityMax}`] },
    }
  }

  if (experience.status !== 'published') {
    const lead = await saveInquiry({ source: 'group', name: input.name, email: input.email, phone: input.phone, topic: experience.title, message: `Interest in proposed experience. Guests: ${input.partySize}. Preferred date: ${input.preferredDate ?? 'Flexible'}. ${input.notes ?? ''}` })
    return lead.recorded ? { status: 'success', message: 'Your interest is recorded. This proposed experience is pending ranch confirmation; no reservation or charge was made.' } : { status: 'error', message: lead.error ?? 'Please try again.' }
  }
  const db = await createSupabaseAdminClient()
  if (!db) return { status: 'pending', message: pendingMessage('Supabase') }

  // Server-side pricing only. Quotes and unpublished examples are never charged automatically.
  const payable = experience.status === 'published' && experience.priceUnit !== 'quote' && experience.priceCents != null
  const amountDue = payable
    ? experience.priceUnit === 'per_person'
      ? experience.priceCents! * input.partySize
      : experience.priceCents!
    : 0

  const user = await getSessionUser()
  const { data: reservation, error } = await db
    .from('reservations')
    .insert({
      user_id: user?.id ?? null,
      experience_id: experience.id,
      contact_name: input.name,
      contact_email: input.email,
      contact_phone: input.phone,
      party_size: input.partySize,
      preferred_date: input.preferredDate,
      notes: input.notes,
      status: payable && integrations.stripe ? 'awaiting_payment' : 'requested',
      amount_due_cents: amountDue,
    })
    .select('id')
    .single()
  if (error || !reservation) return { status: 'error', message: 'We could not save your request. Please try again.' }

  if (input.marketingConsent) {
    await db.from('subscribers').upsert(
      { email: input.email, consent_text: NEWSLETTER_CONSENT, consented_at: new Date().toISOString() },
      { onConflict: 'email' },
    )
  }

  await sendEmail({
    to: input.email,
    template: 'reservation_received',
    subject: `Request received: ${experience.title}`,
    heading: 'Your request is in',
    lines: [
      `${experience.title} for ${input.partySize} guest${input.partySize > 1 ? 's' : ''}${input.preferredDate ? ` on ${input.preferredDate}` : ''}.`,
      'The ranch team will confirm availability. You will receive a separate confirmation once your spot is secured.',
      experience.waiverRequired ? `Each participant must sign the waiver before arrival: ${absoluteUrl(`/waiver/${experience.slug}`)}` : '',
    ].filter(Boolean),
  })

  const stripe = getStripe()
  if (payable && stripe) {
    try {
      const session = await stripe.checkout.sessions.create(
        {
          mode: 'payment',
          customer_email: input.email,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: 'usd',
                unit_amount: amountDue,
                product_data: { name: `${experience.title} · ${input.partySize} guest(s)` },
              },
            },
          ],
          metadata: { kind: 'reservation', id: reservation.id },
          success_url: absoluteUrl(`/account?checkout=success&reservation=${reservation.id}`),
          cancel_url: absoluteUrl(`/experiences/${experience.slug}?checkout=cancelled`),
          expires_at: Math.floor(Date.now() / 1000) + 60 * 30,
        },
        { idempotencyKey: `reservation-${reservation.id}` },
      )
      await db.from('reservations').update({ stripe_checkout_session_id: session.id }).eq('id', reservation.id)
      return { status: 'success', message: 'Redirecting to secure checkout…', redirectUrl: session.url ?? undefined }
    } catch (err) {
      console.error('[reservation] stripe', err)
      return { status: 'error', message: 'Your request was saved but checkout could not start. The ranch will follow up.' }
    }
  }

  if (payable && !stripe) {
    return { status: 'pending', message: `Request saved. ${pendingMessage('Stripe')}` }
  }
  return { status: 'success', message: 'Request received. The ranch team will confirm availability by email.' }
}

export async function reserveMeatShare(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = meatReservationSchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const input = parsed.data

  const product = await getMeatProduct(input.productSlug)
  if (!product) return { status: 'error', message: 'That share is no longer listed.' }
  if (product.status !== 'published') {
    return {
      status: 'pending',
      message: 'This share is an example pending owner confirmation and cannot be reserved yet. Join the waitlist to hear when it opens.',
    }
  }

  const db = await createSupabaseAdminClient()
  if (!db) return { status: 'pending', message: pendingMessage('Supabase') }
  const stripe = getStripe()
  if (!stripe) return { status: 'pending', message: pendingMessage('Stripe') }

  const { data: reserved, error: rpcError } = await db.rpc('reserve_meat_share', {
    p_product_id: product.id,
    p_qty: input.quantity,
  })
  if (rpcError) return { status: 'error', message: 'Inventory check failed. Please try again.' }
  if (!reserved) return { status: 'error', message: 'Not enough shares remain for that quantity. Join the waitlist below.' }

  const release = () => db.rpc('release_meat_share', { p_product_id: product.id, p_qty: input.quantity })
  const est = estimateRange(product)
  const deposit = product.depositCents * input.quantity
  const user = await getSessionUser()

  const { data: order, error } = await db
    .from('orders')
    .insert({
      user_id: user?.id ?? null,
      product_id: product.id,
      quantity: input.quantity,
      contact_name: input.name,
      contact_email: input.email,
      contact_phone: input.phone,
      cut_instructions: input.cutInstructions,
      deposit_cents: deposit,
      est_total_min_cents: est.min * input.quantity,
      est_total_max_cents: est.max * input.quantity,
    })
    .select('id')
    .single()
  if (error || !order) {
    await release()
    return { status: 'error', message: 'We could not create your order. Please try again.' }
  }

  try {
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: input.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: deposit,
              product_data: {
                name: `${product.title} — deposit (${input.quantity})`,
                description: est.isFinal
                  ? 'Fixed-price package.'
                  : `Applied to your final invoice. Estimated total ${money(est.min * input.quantity)}–${money(est.max * input.quantity)}, based on hanging weight.`,
              },
            },
          },
        ],
        metadata: { kind: 'order', id: order.id, product_id: product.id, quantity: String(input.quantity) },
        success_url: absoluteUrl(`/account?checkout=success&order=${order.id}`),
        cancel_url: absoluteUrl(`/meat-shares/${product.slug}?checkout=cancelled`),
        expires_at: Math.floor(Date.now() / 1000) + 60 * 30,
      },
      { idempotencyKey: `order-${order.id}` },
    )
    await db.from('orders').update({ stripe_checkout_session_id: session.id }).eq('id', order.id)
    return { status: 'success', message: 'Share held for 30 minutes. Redirecting to secure checkout…', redirectUrl: session.url ?? undefined }
  } catch (err) {
    console.error('[order] stripe', err)
    await release()
    await db.from('orders').update({ status: 'cancelled' }).eq('id', order.id)
    return { status: 'error', message: 'Checkout could not start, so your hold was released. Please try again.' }
  }
}

export async function signWaiver(_: ActionResult, fd: FormData): Promise<ActionResult> {
  if (isBot(fd)) return thanks
  const parsed = waiverSchema.safeParse(formToObject(fd))
  if (!parsed.success) return invalid(parsed.error)
  const db = await createSupabaseAdminClient()
  if (!db) return { status: 'pending', message: pendingMessage('Supabase') }
  const user = await getSessionUser()
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? null
  const { error } = await db.from('waivers').insert({
    user_id: user?.id ?? null,
    experience_slug: parsed.data.experienceSlug,
    participant_name: parsed.data.participantName,
    is_minor: parsed.data.isMinor,
    guardian_name: parsed.data.guardianName,
    signature: parsed.data.signature,
    waiver_version: WAIVER_VERSION,
    signed_ip: ip,
  })
  if (error) return { status: 'error', message: 'We could not record the waiver. Please try again.' }
  return { status: 'success', message: `Waiver recorded for ${parsed.data.participantName}. Add another participant below if needed.` }
}
