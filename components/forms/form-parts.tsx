'use client'

import { useFormStatus } from 'react-dom'
import { CheckCircle2, CircleAlert, Clock, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ActionResult } from '@/lib/types'
import { cn } from '@/lib/utils'

export function SubmitButton({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" size="lg" disabled={pending} className={cn('h-12 text-base', className)}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </Button>
  )
}

export function FormStatus({ state }: { state: ActionResult }) {
  if (state.status === 'idle' || !state.message) return null
  const styles = {
    success: { Icon: CheckCircle2, cls: 'border-primary/40 bg-primary/10 text-primary' },
    pending: { Icon: Clock, cls: 'border-gold/60 bg-gold/10 text-foreground' },
    error: { Icon: CircleAlert, cls: 'border-destructive/50 bg-destructive/10 text-destructive' },
  }[state.status]
  const { Icon, cls } = styles
  return (
    <div role="status" aria-live="polite" className={cn('flex gap-2 rounded-sm border p-3 text-sm leading-relaxed', cls)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <p>{state.message}</p>
    </div>
  )
}

type FieldProps = {
  name: string
  label: string
  state?: ActionResult
  hint?: string
  className?: string
} & ({ multiline: true; rows?: number } & React.ComponentProps<'textarea'> | ({ multiline?: false } & React.ComponentProps<'input'>))

export function Field({ name, label, state, hint, className, multiline, ...rest }: FieldProps) {
  const error = state?.fieldErrors?.[name]?.[0]
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined
  const common = {
    id: name,
    name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    className: 'text-base',
  }
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={name} className="text-sm font-medium">
        {label}
      </Label>
      {multiline ? (
        <Textarea {...common} {...(rest as React.ComponentProps<'textarea'>)} className="min-h-28 text-base" />
      ) : (
        <Input {...common} {...(rest as React.ComponentProps<'input'>)} className="h-12 text-base" />
      )}
      {hint && (
        <p id={`${name}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-error`} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export function ConsentCheckbox({
  name,
  children,
  required,
}: {
  name: string
  children: React.ReactNode
  required?: boolean
}) {
  return (
    <label htmlFor={name} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed">
      <input
        id={name}
        name={name}
        type="checkbox"
        required={required}
        className="mt-1 size-5 shrink-0 accent-[var(--primary)]"
      />
      <span className="text-muted-foreground">{children}</span>
    </label>
  )
}
