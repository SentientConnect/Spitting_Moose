'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import { joinWaitlist, requestReservation, reserveMeatShare } from '@/app/actions/public'
import { ConsentCheckbox, Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { money } from '@/lib/format'
import { initialActionResult, type ActionResult } from '@/lib/types'

function Honeypot() {
  return <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
}

function useRedirect(state: ActionResult) {
  useEffect(() => {
    if (state.redirectUrl) window.location.assign(state.redirectUrl)
  }, [state.redirectUrl])
}

function FieldError({ state, name }: { state: ActionResult; name: string }) {
  const msg = state.fieldErrors?.[name]?.[0]
  return msg ? <p className="text-xs text-destructive">{msg}</p> : null
}

export function ReservationForm({
  slug,
  capacityMin,
  capacityMax,
  unitPriceCents,
  perPerson,
  quote,
}: {
  slug: string
  capacityMin: number
  capacityMax: number
  unitPriceCents: number | null
  perPerson: boolean
  quote: boolean
}) {
  const [state, action] = useActionState(requestReservation, initialActionResult)
  const [party, setParty] = useState(capacityMin)
  useRedirect(state)
  const total = unitPriceCents == null ? null : perPerson ? unitPriceCents * party : unitPriceCents
  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <Honeypot />
      <input type="hidden" name="experienceSlug" value={slug} />
      <Field name="name" label="Full name" autoComplete="name" required state={state} />
      <Field name="email" label="Email" type="email" inputMode="email" autoComplete="email" required state={state} />
      <Field name="phone" label="Phone (optional)" type="tel" inputMode="tel" autoComplete="tel" state={state} />
      <div className="grid grid-cols-2 gap-4">
        <Field
          name="partySize"
          label="Guests"
          type="number"
          inputMode="numeric"
          min={capacityMin}
          max={capacityMax}
          value={party}
          onChange={(e) => setParty(Math.max(0, Number.parseInt(e.target.value || '0', 10)))}
          state={state}
        />
        <Field name="preferredDate" label="Preferred date" type="date" min={today} state={state} />
      </div>
      <Field name="notes" label="Anything we should know?" multiline rows={3} hint="Riding experience, accessibility needs, occasion." state={state} />

      <div className="flex flex-col gap-1 rounded-sm bg-muted p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Estimated total</span>
          <span className="font-semibold">{quote || total == null ? 'Quoted by the ranch' : money(total)}</span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Pricing is recalculated and confirmed on our server. Nothing is charged until availability is confirmed.
        </p>
      </div>

      <ConsentCheckbox name="requirementsAck" required>
        I have read the requirements and understand participants must sign the ranch waiver.
      </ConsentCheckbox>
      <FieldError state={state} name="requirementsAck" />
      <ConsentCheckbox name="smsConsent">Text me booking updates. Message and data rates may apply; reply STOP to opt out.</ConsentCheckbox>
      <ConsentCheckbox name="marketingConsent">Send me occasional ranch letters.</ConsentCheckbox>
      <SubmitButton>{quote ? 'Send request' : 'Request this experience'}</SubmitButton>
      <FormStatus state={state} />
    </form>
  )
}

export function MeatShareForm({
  slug,
  maxQty,
  depositCents,
  estMinCents,
  estMaxCents,
  isFixed,
}: {
  slug: string
  maxQty: number
  depositCents: number
  estMinCents: number
  estMaxCents: number
  isFixed: boolean
}) {
  const [state, action] = useActionState(reserveMeatShare, initialActionResult)
  const [qty, setQty] = useState(1)
  useRedirect(state)
  const limit = Math.max(1, Math.min(4, maxQty))

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <Honeypot />
      <input type="hidden" name="productSlug" value={slug} />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Quantity</legend>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex size-12 items-center justify-center rounded-sm border border-input text-xl disabled:opacity-40"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <output className="w-10 text-center text-xl font-semibold" aria-live="polite">
            {qty}
          </output>
          <input type="hidden" name="quantity" value={qty} />
          <button
            type="button"
            className="flex size-12 items-center justify-center rounded-sm border border-input text-xl disabled:opacity-40"
            onClick={() => setQty((q) => Math.min(limit, q + 1))}
            disabled={qty >= limit}
            aria-label="Increase quantity"
          >
            +
          </button>
          <span className="text-xs text-muted-foreground">Max {limit} per order</span>
        </div>
        <FieldError state={state} name="quantity" />
      </fieldset>

      <dl className="flex flex-col gap-2 rounded-sm bg-muted p-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Deposit due today</dt>
          <dd className="font-semibold">{money(depositCents * qty)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{isFixed ? 'Total' : 'Estimated total'}</dt>
          <dd className="font-semibold">
            {isFixed ? money(estMinCents * qty) : `${money(estMinCents * qty)}–${money(estMaxCents * qty)}`}
          </dd>
        </div>
        {!isFixed && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Estimate only. Your final price is set by hanging weight after processing. The deposit is applied to that final invoice.
          </p>
        )}
      </dl>

      <Field name="name" label="Full name" autoComplete="name" required state={state} />
      <Field name="email" label="Email" type="email" inputMode="email" autoComplete="email" required state={state} />
      <Field name="phone" label="Phone (optional)" type="tel" inputMode="tel" autoComplete="tel" state={state} />
      <Field
        name="cutInstructions"
        label="Cut preferences (optional)"
        multiline
        rows={3}
        hint="Steak thickness, roast size, ground beef packaging. We will send a full cut sheet."
        state={state}
      />
      {!isFixed && (
        <>
          <ConsentCheckbox name="weightAck" required>
            I understand the final price is based on hanging weight and may differ from the estimate.
          </ConsentCheckbox>
          <FieldError state={state} name="weightAck" />
        </>
      )}
      {isFixed && <input type="hidden" name="weightAck" value="on" />}
      <ConsentCheckbox name="marketingConsent">Send me occasional ranch letters.</ConsentCheckbox>
      <SubmitButton>Reserve with deposit</SubmitButton>
      <FormStatus state={state} />
    </form>
  )
}

export function WaitlistForm({ kind, slug }: { kind: 'experience' | 'meat'; slug: string }) {
  const [state, action] = useActionState(joinWaitlist, initialActionResult)
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <Honeypot />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="itemSlug" value={slug} />
      <Field name="name" label="Full name" autoComplete="name" required state={state} />
      <Field name="email" label="Email" type="email" inputMode="email" autoComplete="email" required state={state} />
      <SubmitButton className="bg-accent text-accent-foreground hover:bg-accent/90">Join the waitlist</SubmitButton>
      <FormStatus state={state} />
    </form>
  )
}
