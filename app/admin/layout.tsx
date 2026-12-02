import type { Metadata } from 'next'
import Link from 'next/link'
import { Wordmark } from '@/components/brand/wordmark'
import { PendingNotice } from '@/components/site/notices'
import { adminSections } from '@/lib/admin-sections'
import { requireAdmin } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Ranch admin', robots: { index: false, follow: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireAdmin()
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link href="/admin" className="flex min-h-11 items-center" aria-label="Admin home">
            <Wordmark />
          </Link>
          <span className="text-xs text-muted-foreground">{access.mode === 'live' ? access.user.email : 'Demo admin'}</span>
        </div>
        <nav aria-label="Admin" className="mx-auto max-w-6xl overflow-x-auto px-3">
          <ul className="flex gap-1 pb-2">
            <li><Link href="/admin" className="flex min-h-11 items-center whitespace-nowrap rounded-sm px-3 text-sm hover:bg-muted">Overview</Link></li>
            {adminSections.map((s) => (
              <li key={s.slug}>
                <Link href={`/admin/${s.slug}`} className="flex min-h-11 items-center whitespace-nowrap rounded-sm px-3 text-sm hover:bg-muted">{s.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8">
        {access.mode === 'demo' && (
          <PendingNotice title="Read-only demo dashboard">
            Supabase isn&apos;t connected, so this shows demonstration content only. Once connected, this area requires a staff or admin account.
          </PendingNotice>
        )}
        {children}
      </main>
    </div>
  )
}
