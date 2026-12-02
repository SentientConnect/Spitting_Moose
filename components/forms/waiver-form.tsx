'use client'

import { useActionState, useState } from 'react'
import { signWaiver } from '@/app/actions/public'
import { ConsentCheckbox, Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { initialActionResult } from '@/lib/types'

export function WaiverForm({ slug }: { slug: string }) {
  const [state, action] = useActionState(signWaiver, initialActionResult)
  const [minor, setMinor] = useState(false)
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <input type="hidden" name="experienceSlug" value={slug} />
      <Field name="participantName" label="Participant full name" autoComplete="name" required state={state} />
      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input type="checkbox" name="isMinor" className="size-5 accent-primary" checked={minor} onChange={(e) => setMinor(e.target.checked)} />
        Participant is under 18
      </label>
      {minor && <Field name="guardianName" label="Parent or guardian full name" required state={state} />}
      <Field name="signature" label="Type your full legal name to sign" required hint="Your typed name, the time and your IP address are recorded as your signature." state={state} />
      <ConsentCheckbox name="agree" required>
        I have read and agree to the waiver above and understand the inherent risks of ranch activities.
      </ConsentCheckbox>
      {state.fieldErrors?.agree && <p className="text-xs text-destructive">{state.fieldErrors.agree[0]}</p>}
      <SubmitButton>Sign waiver</SubmitButton>
      <FormStatus state={state} />
    </form>
  )
}
