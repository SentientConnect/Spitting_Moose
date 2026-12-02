'use client'

import { useActionState } from 'react'
import { sendTeepeeLaunchNotice } from '@/app/actions/teepee-admin'
import { Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { initialActionResult } from '@/lib/types'

export function LaunchNoticeForm({ recipients }: { recipients: number }) {
  const [state, action] = useActionState(sendTeepeeLaunchNotice, initialActionResult)
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field name="subject" label="Subject" state={state} required defaultValue="An update on the Pondside Teepee Retreat" />
      <Field name="message" label="Message" state={state} required multiline hint="Separate paragraphs with a blank line." />
      <FormStatus state={state} />
      <SubmitButton className="sm:w-fit">Send to {recipients} opted-in registrant{recipients === 1 ? '' : 's'}</SubmitButton>
    </form>
  )
}
