'use server'

import { redirect } from 'next/navigation'
import { pendingMessage } from '@/lib/integrations'
import { absoluteUrl } from '@/lib/site'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/types'
import { formToObject, signInSchema, signUpSchema } from '@/lib/validation'

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === 'string' ? v : ''
  return s.startsWith('/') && !s.startsWith('//') && !s.includes('\\') && !/[\r\n]/.test(s) ? s : '/account'
}

export async function signIn(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const parsed = signInSchema.safeParse(formToObject(fd))
  if (!parsed.success) return { status: 'error', message: 'Check the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { status: 'pending', message: pendingMessage('Supabase Auth') }
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { status: 'error', message: 'Email or password is incorrect.' }
  redirect(safeNext(fd.get('next')))
}

export async function signUp(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse(formToObject(fd))
  if (!parsed.success) return { status: 'error', message: 'Check the highlighted fields.', fieldErrors: parsed.error.flatten().fieldErrors }
  const supabase = await createSupabaseServerClient()
  if (!supabase) return { status: 'pending', message: pendingMessage('Supabase Auth') }
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? absoluteUrl('/auth/callback'),
    },
  })
  if (error) return { status: 'error', message: 'Could not create the account. Try a different email or sign in.' }
  return { status: 'success', message: 'Check your email to confirm your account.' }
}

export async function signOut() {
  const supabase = await createSupabaseServerClient()
  await supabase?.auth.signOut()
  redirect('/')
}
