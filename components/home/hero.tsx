import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import type { SiteContent } from '@/lib/types'

export function Hero({ content }: { content: SiteContent }) {
  return (
    <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-primary">
      <Image
        src="/images/hero-ranch.png"
        alt="Cattle grazing in a mountain pasture beside a timber barn at golden hour"
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/85 via-foreground/35 to-foreground/10" />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-32 pb-14 md:pb-20">
        <p className="eyebrow animate-rise text-gold">Colorado · Est. 2022</p>
        <h1
          className="animate-rise max-w-3xl text-5xl leading-[1.02] font-medium text-primary-foreground sm:text-6xl md:text-7xl"
          style={{ animationDelay: '80ms' }}
        >
          {content.heroHeadline}
        </h1>
        <p
          className="animate-rise max-w-xl text-pretty text-lg leading-relaxed text-primary-foreground/90"
          style={{ animationDelay: '160ms' }}
        >
          {content.heroSubtext}
        </p>
        <div className="animate-rise flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '240ms' }}>
          <Link href="/experiences" className={buttonVariants({ size: 'lg', className: 'h-13 bg-gold px-7 text-base text-gold-foreground hover:bg-gold/90' })}>
            Book an Experience
          </Link>
          <Link
            href="/meat-shares"
            className={buttonVariants({
              size: 'lg',
              variant: 'outline',
              className: 'h-13 border-primary-foreground/70 bg-transparent px-7 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground',
            })}
          >
            Reserve a Meat Share
          </Link>
        </div>
      </div>
    </section>
  )
}
