'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, UserRound, X } from 'lucide-react'
import { Wordmark } from '@/components/brand/wordmark'
import { buttonVariants } from '@/components/ui/button'
import { mainNav } from '@/lib/site'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-2">
        <Wordmark />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-sm px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary',
                !item.href.includes('#') && pathname.startsWith(item.href) && 'text-primary',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/account"
            className="hidden size-11 items-center justify-center rounded-sm text-foreground/80 hover:text-primary sm:flex"
            aria-label="Your account"
          >
            <UserRound className="size-5" aria-hidden />
          </Link>
          <Link href="/experiences" className={buttonVariants({ className: 'hidden h-11 px-5 sm:inline-flex' })}>
            Book an experience
          </Link>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-sm text-primary lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="fixed inset-x-0 top-[61px] bottom-0 z-40 flex flex-col gap-1 overflow-y-auto border-t border-border bg-background px-5 py-6 lg:hidden"
        >
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-14 items-center border-b border-border/60 font-serif text-2xl text-primary"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/concierge"
            className="flex min-h-14 items-center border-b border-border/60 font-serif text-2xl text-primary"
          >
            Ask the Ranch Concierge
          </Link>
          <Link
            href="/account"
            className="flex min-h-14 items-center border-b border-border/60 font-serif text-2xl text-primary"
          >
            My account
          </Link>
          <div className="mt-6 flex flex-col gap-3">
            <Link href="/experiences" className={buttonVariants({ size: 'lg', className: 'h-12' })}>
              Book an experience
            </Link>
            <Link href="/meat-shares" className={buttonVariants({ size: 'lg', variant: 'outline', className: 'h-12 border-primary text-primary' })}>
              Reserve a meat share
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
