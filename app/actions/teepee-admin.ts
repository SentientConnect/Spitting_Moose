'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { assertAdminAction } from '@/lib/auth'
import { sendEmail } from '@/lib/email'
import { pendingMessage } from '@/lib/integrations'
import { createSupabaseAdminClient } from '@/lib/supabase/server'
import type { ActionResult } from '@/lib/types'

const notifySchema = z.object({
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(10).max(4000),
})

/** Emails every opted-in registrant who has not yet received a launch notice, then stamps `notified_at`. */
export async function sendTeepeeLaunchNotice(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const access = await assertAdminAction()
  if (!access.ok) {
    return access.reason === 'pending'
      ? { status: 'pending', message: pendingMessage('Supabase') }
      : { status: 'error', message: 'Only staff can send launch notifications.' }
  }
  const parsed = notifySchema.safeParse({ subject: fd.get('subject'), message: fd.get('message') })
  if (!parsed.success) {
    return { status: 'error', message: 'Add a subject and message.', fieldErrors: parsed.error.flatten().fieldErrors }
  }

  const db = await createSupabaseAdminClient()
  if (!db) return { status: 'pending', message: pendingMessage('Supabase') }
  const { data, error } = await db
    .from('teepee_waitlist')
    .select('id, name, email')
    .eq('launch_updates', true)
    .is('notified_at', null)
    .limit(500)
  if (error) return { status: 'error', message: 'Could not load the waitlist.' }
  if (!data.length) return { status: 'success', message: 'Everyone who opted in has already been notified.' }

  const sent: string[] = []
  for (const lead of data) {
    const result = await sendEmail({
      to: lead.email,
      template: 'teepee_waitlist',
      subject: parsed.data.subject,
      heading: `Hi ${String(lead.name).split(' ')[0]}`,
      lines: parsed.data.message.split(/\n{2,}/),
    })
    if (result.sent) sent.push(lead.id)
  }
  if (sent.length) {
    await db.from('teepee_waitlist').update({ notified_at: new Date().toISOString() }).in('id', sent)
  }
  revalidatePath('/admin/teepee-waitlist')
  return {
    status: sent.length ? 'success' : 'error',
    message: sent.length ? `Sent to ${sent.length} of ${data.length} registrants.` : 'No emails were sent. Check that email delivery is configured.',
  }
}
