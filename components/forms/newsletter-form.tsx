'use client'

import { useActionState } from 'react'
import { subscribeNewsletter } from '@/app/actions/public'
import { ConsentCheckbox, Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { initialActionResult } from '@/lib/types'

export function NewsletterForm() {
  const [state, action] = useActionState(subscribeNewsletter, initialActionResult)
  return (
    <form action={action} className="flex w-full flex-col gap-4" noValidate>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Field name="email" label="Email address" type="email" autoComplete="email" inputMode="email" required state={state} />
      <ConsentCheckbox name="consent" required>
        I agree to receive occasional emails from Spitting Moose Ranch. I can unsubscribe at any time.
      </ConsentCheckbox>
      {state.fieldErrors?.consent && <p className="text-xs text-destructive">{state.fieldErrors.consent[0]}</p>}
      <SubmitButton>Join the ranch letter</SubmitButton>
      <FormStatus state={state} />
    </form>
  )
}
