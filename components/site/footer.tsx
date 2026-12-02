import Link from 'next/link'
import { Wordmark } from '@/components/brand/wordmark'
import { siteConfig } from '@/lib/site'

const columns = [
  {
    title: 'Visit',
    links: [
      { href: '/experiences', label: 'Experiences' },
      { href: '/experiences/custom-group-reservation', label: 'Group reservations' },
      { href: '/#events', label: 'Seasonal events' },
      { href: '/concierge', label: 'Ranch Concierge' },
    ],
  },
  {
    title: 'From the ranch',
    links: [
      { href: '/meat-shares', label: 'Meat shares' },
      { href: '/meat-shares#how-it-works', label: 'How hanging weight works' },
      { href: '/account', label: 'Order status' },
    ],
  },
  {
    title: 'Fine print',
    links: [
      { href: '/legal/privacy', label: 'Privacy policy' },
      { href: '/legal/terms', label: 'Terms of service' },
      { href: '/legal/cancellations', label: 'Cancellation & refunds' },
      { href: '/legal/accessibility', label: 'Accessibility' },
      { href: '/contact', label: 'Contact' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-14 md:flex-row md:justify-between">
        <div className="flex max-w-xs flex-col gap-4">
          <Wordmark inverted size="lg" />
          <p className="text-sm leading-relaxed text-primary-foreground/75">
            Authentic Colorado ranch experiences and responsibly raised food, direct from the land.
          </p>
          <p className="text-xs text-primary-foreground/60">
            Ranch location shared with confirmed guests. Contact details pending owner confirmation.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <h2 className="eyebrow font-sans text-gold">{col.title}</h2>
              <ul className="flex flex-col">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="flex min-h-10 items-center text-sm text-primary-foreground/85 hover:text-primary-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-primary-foreground/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-primary-foreground/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <a href={siteConfig.attribution.href} className="hover:text-primary-foreground" rel="noopener">
            {siteConfig.attribution.label}
          </a>
        </div>
      </div>
    </footer>
  )
}
