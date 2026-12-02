import type Stripe from 'stripe'
import { getStripe } from '@/lib/stripe'
import { createSupabaseAdminClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  const db = await createSupabaseAdminClient()
  if (!stripe || !secret || !db) return new Response('Webhook not configured', { status: 503 })

  const signature = req.headers.get('stripe-signature')
  if (!signature) return new Response('Missing signature', { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(await req.text(), signature, secret)
  } catch {
    return new Response('Invalid signature', { status: 400 })
  }

  // Idempotency: the primary key rejects a second insert of the same event.
  const { error: dupe } = await db.from('stripe_events').insert({ id: event.id, type: event.type })
  if (dupe) return Response.json({ received: true, duplicate: true })

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.expired') {
    const session = event.data.object as Stripe.Checkout.Session
    const { kind, id, product_id, quantity } = session.metadata ?? {}
    const paid = event.type === 'checkout.session.completed' && session.payment_status === 'paid'

    if (kind === 'reservation' && id) {
      await db
        .from('reservations')
        .update(paid ? { status: 'confirmed', amount_paid_cents: session.amount_total ?? 0 } : { status: 'cancelled' })
        .eq('id', id)
        .eq('stripe_checkout_session_id', session.id)
    }

    if (kind === 'order' && id) {
      if (paid) {
        await db.from('orders').update({ status: 'deposit_paid', amount_paid_cents: session.amount_total ?? 0 }).eq('id', id).eq('stripe_checkout_session_id', session.id)
      } else {
        const { data } = await db.from('orders').update({ status: 'cancelled' }).eq('id', id).eq('status', 'reserved').select('id')
        if (data?.length && product_id && quantity) {
          await db.rpc('release_meat_share', { p_product_id: product_id, p_qty: Number(quantity) })
        }
      }
    }
  }

  return Response.json({ received: true })
}
