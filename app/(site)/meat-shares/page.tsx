import type { Metadata } from 'next'
import { MeatCard } from '@/components/meat/meat-card'
import { PageIntro } from '@/components/site/page-intro'
import { SectionHeading } from '@/components/site/section-heading'
import { getKnowledge, getMeatProducts } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Meat Shares — Whole, Half & Quarter Beef',
  description: 'Reserve a whole, half or quarter beef share direct from a Colorado ranch. Transparent hanging-weight pricing, deposits and scheduled pickup.',
  alternates: { canonical: '/meat-shares' },
}

const faq = [
  {
    q: 'What is hanging weight?',
    a: 'The weight of the carcass after harvest, before cutting and packaging. Weight-based shares are priced per pound of hanging weight. Your take-home weight will be lower once bones and trim are removed.',
  },
  {
    q: 'Why is the price an estimate?',
    a: 'Every animal is different. We show a range from typical hanging weights. Your final invoice is calculated once the processor weighs your animal.',
  },
  {
    q: 'What does the deposit do?',
    a: 'It holds your share from limited inventory and is applied in full to your final invoice. The balance is due before pickup.',
  },
  {
    q: 'How does pickup work?',
    a: 'Once processing is complete you choose a pickup window. Bring coolers — shares come cut, wrapped and frozen.',
  },
]

export default async function MeatSharesPage() {
  const [products, knowledge] = await Promise.all([getMeatProducts(), getKnowledge()])
  const refundPolicy = knowledge.find((k) => k.id === 'k-refunds' || k.question.toLowerCase().includes('refund'))

  return (
    <>
      <PageIntro
        eyebrow="Meat shares"
        title="Raised here. Reserved by you."
        body="Choose your share, place a deposit and pick up from the ranch. Inventory is limited each season."
        image="/images/meat-share.png"
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="sr-only">Available shares</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <MeatCard key={p.id} product={p} />
          ))}
        </div>
      </section>
      <section id="how-it-works" className="scroll-mt-20 bg-secondary py-16 md:py-24">
        <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 md:flex-row md:gap-16">
          <SectionHeading eyebrow="How it works" title="Straight answers on pricing" className="md:w-1/3" />
          <dl className="flex flex-1 flex-col">
            {faq.map((f) => (
              <div key={f.q} className="flex flex-col gap-2 border-b border-border py-5 first:pt-0">
                <dt className="font-serif text-xl text-primary">{f.q}</dt>
                <dd className="leading-relaxed text-muted-foreground">{f.a}</dd>
              </div>
            ))}
            <div className="flex flex-col gap-2 py-5">
              <dt className="font-serif text-xl text-primary">Cancellations and refunds</dt>
              <dd className="leading-relaxed text-muted-foreground">
                {refundPolicy?.verified ? refundPolicy.answer : 'Policy pending owner and legal review. Contact the ranch before reserving if this affects your decision.'}
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  )
}
