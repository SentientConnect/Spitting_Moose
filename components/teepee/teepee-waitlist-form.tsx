'use client'

import { useActionState } from 'react'
import { joinTeepeeWaitlist } from '@/app/actions/public'
import { ConsentCheckbox, Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { budgetOptions, seasonOptions, stayOptions } from '@/lib/teepee'
import { initialActionResult, type ActionResult } from '@/lib/types'

function SelectField({
  name,
  label,
  options,
  state,
  required,
  placeholder,
}: {
  name: string
  label: string
  options: readonly { value: string; label: string }[]
  state: ActionResult
  required?: boolean
  placeholder: string
}) {
  const error = state.fieldErrors?.[name]?.[0]
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        defaultValue=""
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
      >
        <option value="" disabled={required}>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${name}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

const guestOptions = Array.from({ length: 8 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} guest${i ? 's' : ''}` }))

export function TeepeeWaitlistForm() {
  const [state, action] = useActionState(joinTeepeeWaitlist, initialActionResult)

  if (state.status === 'success') {
    return (
      <div className="flex flex-col gap-3 rounded-sm border border-primary/40 bg-primary/10 p-6" role="status" aria-live="polite">
        <p className="eyebrow text-accent">Waitlist confirmed</p>
        <p className="font-serif text-2xl text-primary">{"You're on the list."}</p>
        <p className="leading-relaxed text-muted-foreground">{state.message}</p>
      </div>
    )
  }

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Field name="name" label="Name" autoComplete="name" required state={state} />
      <Field name="email" label="Email" type="email" inputMode="email" autoComplete="email" required state={state} />
      <Field name="phone" label="Phone (optional)" type="tel" inputMode="tel" autoComplete="tel" state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField name="guests" label="Number of guests" options={guestOptions} state={state} required placeholder="Choose" />
        <SelectField name="preferredSeason" label="Preferred season" options={seasonOptions} state={state} required placeholder="Choose" />
        <SelectField name="stayLength" label="Preferred length of stay" options={stayOptions} state={state} required placeholder="Choose" />
        <SelectField name="budgetBand" label="Nightly budget (optional)" options={budgetOptions} state={state} placeholder="Prefer not to say" />
      </div>
      <ConsentCheckbox name="launchUpdates">
        Email me updates about this retreat, including if and when it opens. I can unsubscribe at any time.
      </ConsentCheckbox>
      <SubmitButton className="w-full">Join the Waitlist</SubmitButton>
      <p className="text-xs leading-relaxed text-muted-foreground">
        No payment or deposit is collected. Joining the waitlist does not reserve a stay.
      </p>
      <FormStatus state={state} />
    </form>
  )
}
