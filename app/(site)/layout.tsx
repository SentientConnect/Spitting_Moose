import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { SiteFooter } from '@/components/site/footer'
import { SiteHeader } from '@/components/site/header'
import { DemoContentBanner } from '@/components/site/notices'
import { usingDemoContent } from '@/lib/data'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      {(await usingDemoContent()) && <DemoContentBanner />}
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <Link
        href="/concierge"
        className="fixed right-4 bottom-4 z-30 flex h-14 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground shadow-lg shadow-foreground/20 transition-transform hover:-translate-y-0.5"
        style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
      >
        <MessageCircle className="size-5" aria-hidden />
        Ask AURA
      </Link>
    </>
  )
}
