import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PendingNotice } from '@/components/site/notices'

const docs = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['What we collect', 'Contact details, booking and order information, signed waivers, and communication preferences you provide.'],
      ['How we use it', 'To fulfil bookings and orders, send transactional messages, and — only with your consent — send ranch letters or texts.'],
      ['Payments', 'Card payments are processed by Stripe. We never see or store full card numbers.'],
      ['Your choices', 'Unsubscribe from any email, reply STOP to texts, or contact us to access or delete your data.'],
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      ['Bookings', 'Requests are not confirmed until the ranch confirms availability in writing.'],
      ['Meat shares', 'Estimated prices are based on typical hanging weights; final pricing is calculated after processing.'],
      ['Conduct', 'Guests must follow staff safety instructions at all times while on ranch property.'],
    ],
  },
  cancellations: {
    title: 'Cancellation & Refund Policy',
    sections: [['Policy', 'The ranch has not yet published its cancellation and refund terms. Contact us before booking if this affects your plans.']],
  },
} as const

type Doc = keyof typeof docs

export function generateStaticParams() {
  return Object.keys(docs).map((doc) => ({ doc }))
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const d = docs[(await params).doc as Doc]
  return d ? { title: d.title, alternates: { canonical: `/legal/${(await params).doc}` } } : {}
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const d = docs[(await params).doc as Doc]
  if (!d) notFound()
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-14">
      <h1 className="text-4xl font-medium text-primary">{d.title}</h1>
      <PendingNotice title="Draft — pending legal review">
        This is a structural draft. It must be reviewed and finalized by the ranch&apos;s attorney before launch.
      </PendingNotice>
      {d.sections.map(([h, b]) => (
        <section key={h} className="flex flex-col gap-2">
          <h2 className="text-2xl font-medium text-primary">{h}</h2>
          <p className="leading-relaxed text-muted-foreground">{b}</p>
        </section>
      ))}
    </article>
  )
}
