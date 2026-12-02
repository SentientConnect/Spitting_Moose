import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, Clock, FileSignature, ShieldCheck, Users } from 'lucide-react'
import { ReservationForm } from '@/components/forms/booking-forms'
import { ExampleBadge, PendingNotice } from '@/components/site/notices'
import { getExperience } from '@/lib/data'
import { categoryLabel, duration, experiencePriceLabel } from '@/lib/format'
import { siteConfig } from '@/lib/site'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ checkout?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const exp = await getExperience((await params).slug)
  if (!exp) return {}
  return {
    title: exp.title,
    description: exp.summary,
    alternates: { canonical: `/experiences/${exp.slug}` },
    openGraph: { images: [exp.image] },
  }
}

export default async function ExperienceDetail({ params, searchParams }: Props) {
  const [{ slug }, { checkout }] = await Promise.all([params, searchParams])
  const exp = await getExperience(slug)
  if (!exp) notFound()

  const facts = [
    { Icon: Clock, label: 'Duration', value: duration(exp.durationMinutes) },
    { Icon: Users, label: 'Group size', value: `${exp.capacityMin}–${exp.capacityMax} guests` },
    { Icon: CalendarDays, label: 'Season', value: exp.seasonLabel ?? (exp.availability === 'by_request' ? 'By request' : 'Scheduled') },
    { Icon: ShieldCheck, label: 'Minimum age', value: exp.minAge ? `${exp.minAge}+` : 'All ages' },
  ]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: exp.title,
    description: exp.summary,
    provider: { '@type': 'LocalBusiness', name: siteConfig.name },
    ...(exp.priceCents != null && exp.priceUnit !== 'quote'
      ? { offers: { '@type': 'Offer', price: (exp.priceCents / 100).toFixed(2), priceCurrency: 'USD' } }
      : {}),
  }

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="relative aspect-[4/3] max-h-[60svh] w-full md:aspect-[21/9]">
        <Image src={exp.image} alt={`${exp.title} at Spitting Moose Ranch`} fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-12 lg:flex-row lg:gap-16">
        <div className="flex flex-1 flex-col gap-8">
          <div className="flex flex-col gap-3">
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
              <Link href="/experiences" className="hover:text-primary">
                Experiences
              </Link>{' '}
              / <span>{categoryLabel[exp.category]}</span>
            </nav>
            <ExampleBadge status={exp.status} className="self-start" />
            <h1 className="text-4xl leading-tight font-medium text-primary md:text-5xl">{exp.title}</h1>
            <p className="text-xl font-semibold">{experiencePriceLabel(exp)}</p>
          </div>
          <dl className="grid grid-cols-2 gap-4 border-y border-border py-6">
            {facts.map(({ Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                <div>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="text-pretty text-lg leading-relaxed">{exp.description}</p>
          {exp.requirements.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-2xl font-medium text-primary">Before you come</h2>
              <ul className="flex flex-col gap-2">
                {exp.requirements.map((r) => (
                  <li key={r} className="flex gap-3 leading-relaxed">
                    <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-gold" />
                    {r}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {exp.waiverRequired && (
            <Link
              href={`/waiver/${exp.slug}`}
              className="flex items-center gap-3 rounded-sm border border-border bg-card p-4 hover:border-primary"
            >
              <FileSignature className="size-6 text-accent" aria-hidden />
              <span className="flex flex-col">
                <span className="font-semibold">Waiver required</span>
                <span className="text-sm text-muted-foreground">Each participant signs digitally before arrival.</span>
              </span>
            </Link>
          )}
        </div>

        <aside id="book" className="w-full lg:sticky lg:top-24 lg:w-[26rem] lg:self-start">
          <div className="flex flex-col gap-5 rounded-sm border border-border bg-card p-5 md:p-6">
            <h2 className="text-2xl font-medium text-primary">
              {exp.availability === 'by_request' ? 'Send a request' : 'Request your spot'}
            </h2>
            {checkout === 'cancelled' && (
              <PendingNotice title="Checkout cancelled">Your request was saved but no payment was taken.</PendingNotice>
            )}
            {exp.status !== 'published' && (
              <PendingNotice title="Example offering">
                Details are pending owner confirmation. Requests are recorded for follow-up; nothing is charged.
              </PendingNotice>
            )}
            <ReservationForm
              slug={exp.slug}
              capacityMin={exp.capacityMin}
              capacityMax={exp.capacityMax}
              unitPriceCents={exp.priceCents}
              perPerson={exp.priceUnit === 'per_person'}
              quote={exp.priceUnit === 'quote'}
            />
          </div>
        </aside>
      </div>
    </article>
  )
}
