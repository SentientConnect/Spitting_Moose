import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Scale, Snowflake, Truck } from 'lucide-react'
import { ExperienceCard } from '@/components/experiences/experience-card'
import { NewsletterForm } from '@/components/forms/newsletter-form'
import { MeatCard } from '@/components/meat/meat-card'
import { ExampleBadge } from '@/components/site/notices'
import { FenceRule, SectionHeading } from '@/components/site/section-heading'
import { buttonVariants } from '@/components/ui/button'
import type { Experience, GalleryImage, MeatProduct, SeasonalEvent, SiteContent, Testimonial } from '@/lib/types'

export function Welcome({ content }: { content: SiteContent }) {
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-20 md:flex-row md:items-center md:gap-16 md:py-28">
      <div className="flex flex-1 flex-col gap-5">
        <p className="eyebrow text-accent">Welcome</p>
        <h2 className="text-4xl leading-tight font-medium text-primary md:text-5xl">{content.welcomeHeading}</h2>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{content.welcomeBody}</p>
        <FenceRule className="max-w-xs pt-2" />
      </div>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm md:w-[42%]">
        <Image src="/images/gallery-tack.png" alt="Leather saddles and tack hanging inside a timber barn" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
      </div>
    </section>
  )
}

export function FeaturedExperiences({ experiences }: { experiences: Experience[] }) {
  return (
    <section className="bg-secondary py-20 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Ranch experiences"
            title="Saddle up, walk the land, learn the work"
            body="Guided rides, working-ranch tours, agricultural workshops and private gatherings — each hosted by the people who run the place."
          />
          <Link href="/experiences" className={buttonVariants({ variant: 'outline', className: 'h-11 self-start border-primary text-primary md:self-auto' })}>
            All experiences <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {experiences.slice(0, 3).map((e) => (
            <ExperienceCard key={e.id} experience={e} />
          ))}
        </div>
      </div>
    </section>
  )
}

const steps = [
  { Icon: Scale, title: 'Reserve with a deposit', body: 'Choose a whole, half, quarter or package. A deposit holds your share from limited inventory.' },
  { Icon: Snowflake, title: 'We weigh and process', body: 'Final pricing is set by hanging weight at the processor — you see the real number before paying the balance.' },
  { Icon: Truck, title: 'Pick up your share', body: 'Choose a pickup window. Bring coolers; your share comes cut, wrapped and frozen.' },
]

export function MeatShareHighlight({ products }: { products: MeatProduct[] }) {
  return (
    <section className="bg-primary py-20 text-primary-foreground md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5">
        <div className="flex flex-col gap-10 md:flex-row md:gap-16">
          <div className="flex flex-1 flex-col gap-4">
            <p className="eyebrow text-gold">Meat shares</p>
            <h2 className="text-4xl leading-tight font-medium md:text-5xl">Fill your freezer straight from the pasture</h2>
            <p className="text-pretty text-lg leading-relaxed text-primary-foreground/80">
              Buy directly from the ranch. Transparent hanging-weight pricing, clear deposits and scheduled pickups — no guesswork at the counter.
            </p>
          </div>
          <ol className="flex flex-1 flex-col gap-6">
            {steps.map(({ Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-sans text-base font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-primary-foreground/75">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="grid gap-5 text-foreground md:grid-cols-3">
          {products.slice(0, 3).map((p) => (
            <MeatCard key={p.id} product={p} />
          ))}
        </div>
        <Link href="/meat-shares" className={buttonVariants({ size: 'lg', className: 'h-12 self-start bg-gold px-5 text-gold-foreground hover:bg-gold/90' })}>
          See every share
        </Link>
      </div>
    </section>
  )
}

export function LandSection({ content }: { content: SiteContent }) {
  return (
    <section id="land" className="scroll-mt-20">
      <div className="relative h-72 md:h-[28rem]">
        <Image src="/images/pasture.png" alt="Cattle in a misty mountain pasture at dawn" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-20 md:flex-row md:gap-16">
        <SectionHeading eyebrow="Our land" title={content.landHeading} body={content.landBody} className="flex-1" />
        <ul className="flex flex-1 flex-col">
          {content.landPrinciples.map((p) => (
            <li key={p.title} className="flex flex-col gap-1 border-b border-border py-5 first:pt-0">
              <h3 className="text-xl font-medium text-primary">{p.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function EventsSection({ events }: { events: SeasonalEvent[] }) {
  if (!events.length) return null
  return (
    <section id="events" className="scroll-mt-20 bg-secondary py-20 md:py-28">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5">
        <SectionHeading eyebrow="On the calendar" title="Seasonal gatherings" />
        <div className="grid gap-6 md:grid-cols-2">
          {events.map((evt) => (
            <article key={evt.id} className="flex flex-col overflow-hidden rounded-sm border border-border bg-card sm:flex-row">
              <div className="relative aspect-[16/10] sm:aspect-auto sm:w-2/5">
                <Image src={evt.image} alt="" fill sizes="(min-width: 640px) 20vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col gap-2 p-5">
                <ExampleBadge status={evt.status} className="self-start" />
                <p className="eyebrow text-accent">{evt.dateLabel}</p>
                <h3 className="text-2xl font-medium text-primary">{evt.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{evt.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function GallerySection({ images }: { images: GalleryImage[] }) {
  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-20 md:py-28">
      <SectionHeading eyebrow="From the ranch" title="A look around" />
      <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {images.map((img, i) => (
          <li
            key={img.id}
            className={`relative aspect-[4/5] w-[78%] shrink-0 snap-start overflow-hidden rounded-sm md:w-auto ${i === 0 ? 'md:col-span-2 md:row-span-2 md:aspect-auto' : ''}`}
          >
            <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 33vw, 80vw" className="object-cover" />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section className="border-y border-border py-20">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 text-center">
        <p className="eyebrow text-accent">Guest words</p>
        {testimonials.length ? (
          testimonials.slice(0, 1).map((t) => (
            <figure key={t.id} className="flex flex-col gap-5">
              <blockquote className="font-serif text-2xl leading-snug text-primary md:text-3xl">{`“${t.quote}”`}</blockquote>
              <figcaption className="text-sm text-muted-foreground">
                {t.author}
                {t.context ? ` · ${t.context}` : ''}
              </figcaption>
            </figure>
          ))
        ) : (
          <>
            <p className="font-serif text-2xl leading-snug text-primary md:text-3xl">
              Guest testimonials will appear here once verified reviews are approved by the ranch.
            </p>
            <p className="text-sm text-muted-foreground">We only publish words from real guests, with their permission.</p>
          </>
        )}
      </div>
    </section>
  )
}

export function NewsletterSection({ content }: { content: SiteContent }) {
  return (
    <section className="bg-accent py-20 text-accent-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 md:flex-row md:items-center md:gap-16">
        <div className="flex flex-1 flex-col gap-4">
          <p className="eyebrow text-gold">Stay in touch</p>
          <h2 className="text-4xl leading-tight font-medium">{content.newsletterHeading}</h2>
          <p className="text-pretty leading-relaxed text-accent-foreground/85">{content.newsletterBody}</p>
        </div>
        <div className="flex-1 rounded-sm bg-card p-6 text-card-foreground">
          <NewsletterForm />
        </div>
      </div>
    </section>
  )
}
