import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Coffee, Flame, Footprints, Heart, Armchair, BedDouble, Tent, UtensilsCrossed } from 'lucide-react'
import { FutureLabel } from '@/components/teepee/teepee-feature'
import { TeepeeWaitlistForm } from '@/components/teepee/teepee-waitlist-form'
import { buttonVariants } from '@/components/ui/button'
import { TEEPEE_DISCLAIMER, TEEPEE_PATH, TEEPEE_TITLE } from '@/lib/teepee'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: TEEPEE_TITLE,
  description:
    'A proposed pondside teepee retreat at Spitting Moose Ranch: firelit evenings, stargazing and morning coffee over the water. In development — join the waitlist.',
  alternates: { canonical: TEEPEE_PATH },
  openGraph: { images: ['/images/teepee-pond-night.jpg'] },
}

const features = [
  { Icon: Tent, title: 'Pondside teepee accommodations', body: 'Canvas teepees proposed along the edge of the ranch pond, with the water a few steps from the door.' },
  { Icon: BedDouble, title: 'Comfortable bedding & rustic furnishings', body: 'The vision includes a proper bed, wool blankets, hide rugs and lantern light — rustic, never roughing it.' },
  { Icon: Armchair, title: 'Private outdoor seating', body: 'A personal fireside area with timber chairs for quiet evenings outside your teepee.' },
  { Icon: Flame, title: 'Fireside evenings & stargazing', body: 'Away from town lights, the Colorado night sky is the main event.' },
  { Icon: Coffee, title: 'Morning coffee over the pond', body: 'Mist on the water, the first light on the ridgeline and a warm cup in hand.' },
  { Icon: Footprints, title: 'Nature walks & wildlife', body: 'Ranch trails and quiet observation of the wildlife that visits the pond.' },
  { Icon: UtensilsCrossed, title: 'Potential ranch-to-table dining', body: 'We are exploring meals built around food raised right here on the ranch.' },
  { Icon: Heart, title: 'Romantic getaways & weekend retreats', body: 'Designed with couples and small groups in mind, for a night or a long weekend.' },
]

function ConceptCaption({ children }: { children: React.ReactNode }) {
  return <figcaption className="text-xs leading-relaxed text-muted-foreground">Conceptual rendering · {children}</figcaption>
}

export default function TeepeeRetreatPage() {
  return (
    <>
      <section aria-labelledby="teepee-title" className="relative isolate overflow-hidden bg-night text-night-foreground">
        <Image
          src="/images/teepee-pond-night.jpg"
          alt="Conceptual rendering of a lantern-lit teepee beside the ranch pond at night beneath the Milky Way"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[25%_center]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/60 to-night/10" />
        <div className="mx-auto flex min-h-[40rem] max-w-6xl flex-col justify-end gap-5 px-5 pb-12 pt-36 md:min-h-[46rem] md:pb-16">
          <nav aria-label="Breadcrumb" className="animate-rise text-sm text-night-foreground/80">
            <Link href="/experiences" className="underline-offset-4 hover:underline">Experiences</Link> / Teepee retreat
          </nav>
          <FutureLabel className="animate-rise" />
          <h1 id="teepee-title" className="animate-rise max-w-3xl text-balance font-serif text-4xl font-medium leading-tight md:text-6xl" style={{ animationDelay: '80ms' }}>
            {TEEPEE_TITLE}
          </h1>
          <p className="animate-rise max-w-xl text-pretty leading-relaxed text-night-foreground/85 md:text-lg" style={{ animationDelay: '160ms' }}>
            A proposed overnight escape beside the ranch pond. We are gauging interest before we build — your registration helps decide whether it happens.
          </p>
          <a href="#waitlist" className={cn(buttonVariants({ size: 'lg' }), 'animate-rise h-12 w-full bg-gold px-6 text-base text-gold-foreground hover:bg-gold/90 sm:w-fit')} style={{ animationDelay: '240ms' }}>
            Join the Waitlist
          </a>
        </div>
      </section>

      <div className="border-b border-gold/50 bg-gold/15">
        <p className="mx-auto max-w-6xl px-5 py-4 text-sm leading-relaxed text-foreground">
          <strong className="font-semibold">In development.</strong> {TEEPEE_DISCLAIMER}
        </p>
      </div>

      <section aria-labelledby="vision-title" className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-16 md:py-24">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">The proposed experience</p>
          <h2 id="vision-title" className="text-balance font-serif text-3xl font-medium text-primary md:text-5xl">
            Slow evenings, a wide sky and nowhere to be.
          </h2>
        </div>
        <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ Icon, title, body }) => (
            <li key={title} className="flex flex-col gap-2 border-t border-border pt-5">
              <Icon className="size-6 text-accent" aria-hidden />
              <h3 className="text-lg font-medium leading-snug">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">Amenities shown are ideas under consideration and are not final.</p>
      </section>

      <section aria-labelledby="gallery-title" className="bg-secondary">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 md:py-24">
          <h2 id="gallery-title" className="font-serif text-3xl font-medium text-primary md:text-4xl">From dusk to first light</h2>
          <div className="grid gap-6 md:grid-cols-5">
            <figure className="flex flex-col gap-2 md:col-span-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                <Image src="/images/teepee-interior.png" alt="Conceptual rendering of a teepee interior with a made bed, wool blankets, hide rug and lanterns" fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
              </div>
              <ConceptCaption>Proposed interior</ConceptCaption>
            </figure>
            <figure className="flex flex-col gap-2 md:col-span-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm md:aspect-auto md:flex-1">
                <Image src="/images/teepee-morning.png" alt="Conceptual rendering of morning coffee by the pond with mist on the water and a teepee behind" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
              </div>
              <ConceptCaption>Morning by the pond</ConceptCaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="waitlist" aria-labelledby="waitlist-title" className="scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div className="flex flex-col gap-4">
            <FutureLabel className="border-accent/50 bg-accent/10 text-accent [&>span]:bg-accent" />
            <h2 id="waitlist-title" className="text-balance font-serif text-3xl font-medium text-primary md:text-5xl">Join the waitlist</h2>
            <p className="max-w-md leading-relaxed text-muted-foreground">
              Tell us how you would like to stay. It takes under a minute, there is no payment or deposit, and you can ask us to remove your details at any time.
            </p>
          </div>
          <div className="rounded-sm border border-border bg-card p-5 md:p-8">
            <TeepeeWaitlistForm />
          </div>
        </div>
      </section>
    </>
  )
}
