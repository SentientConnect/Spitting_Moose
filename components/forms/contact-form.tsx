'use client'

import { useActionState } from 'react'
import { submitInquiry } from '@/app/actions/public'
import { Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { initialActionResult } from '@/lib/types'

const topics = ['General question', 'Private event or group', 'Meat shares', 'Media or partnership']

export function ContactForm() {
  const [state, action] = useActionState(submitInquiry, initialActionResult)
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <Field name="name" label="Full name" autoComplete="name" required state={state} />
      <Field name="email" label="Email" type="email" inputMode="email" autoComplete="email" required state={state} />
      <Field name="phone" label="Phone (optional)" type="tel" inputMode="tel" autoComplete="tel" state={state} />
      <div className="flex flex-col gap-2">
        <label htmlFor="topic" className="text-sm font-medium">Topic</label>
        <select id="topic" name="topic" className="h-12 rounded-sm border border-input bg-background px-3 text-base">
          {topics.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <Field name="message" label="Message" multiline rows={5} required state={state} />
      <SubmitButton>Send message</SubmitButton>
      <FormStatus state={state} />
    </form>
  )
}
