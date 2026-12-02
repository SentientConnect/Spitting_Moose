import type { Metadata } from 'next'
import { AuthForms } from '@/components/forms/auth-forms'
import { PendingNotice } from '@/components/site/notices'
import { supabaseLive } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  const safe = next?.startsWith('/') && !next.startsWith('//') ? next : '/account'
  return (
    <section className="mx-auto flex max-w-md flex-col gap-6 px-5 py-14">
      <div className="flex flex-col gap-2">
        <p className="eyebrow text-accent">Your account</p>
        <h1 className="text-4xl font-medium text-primary">Welcome back to the ranch</h1>
      </div>
      {!(await supabaseLive()) && (
        <PendingNotice title="Accounts pending">
          Sign-in activates once the ranch connects Supabase. You can still request experiences and reserve shares as a guest.
        </PendingNotice>
      )}
      <AuthForms next={safe} />
    </section>
  )
}
