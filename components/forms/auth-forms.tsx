'use client'

import { useActionState, useState } from 'react'
import { signIn, signUp } from '@/app/actions/account'
import { Field, FormStatus, SubmitButton } from '@/components/forms/form-parts'
import { initialActionResult } from '@/lib/types'
import { cn } from '@/lib/utils'

export function AuthForms({ next }: { next: string }) {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [inState, inAction] = useActionState(signIn, initialActionResult)
  const [upState, upAction] = useActionState(signUp, initialActionResult)

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" className="grid grid-cols-2 rounded-sm bg-muted p-1">
        {(['in', 'up'] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn('min-h-11 rounded-sm text-sm font-medium', mode === m ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground')}
          >
            {m === 'in' ? 'Sign in' : 'Create account'}
          </button>
        ))}
      </div>
      {mode === 'in' ? (
        <form action={inAction} className="flex flex-col gap-4" noValidate>
          <input type="hidden" name="next" value={next} />
          <Field name="email" label="Email" type="email" autoComplete="email" inputMode="email" required state={inState} />
          <Field name="password" label="Password" type="password" autoComplete="current-password" required state={inState} />
          <SubmitButton>Sign in</SubmitButton>
          <FormStatus state={inState} />
        </form>
      ) : (
        <form action={upAction} className="flex flex-col gap-4" noValidate>
          <Field name="fullName" label="Full name" autoComplete="name" required state={upState} />
          <Field name="email" label="Email" type="email" autoComplete="email" inputMode="email" required state={upState} />
          <Field name="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." required state={upState} />
          <SubmitButton>Create account</SubmitButton>
          <FormStatus state={upState} />
        </form>
      )}
    </div>
  )
}
