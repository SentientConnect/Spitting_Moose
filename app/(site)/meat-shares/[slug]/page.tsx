import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MeatShareForm, WaitlistForm } from '@/components/forms/booking-forms'
import { InventoryMeter } from '@/components/meat/meat-card'
import { ExampleBadge, PendingNotice } from '@/components/site/notices'
import { getMeatProduct } from '@/lib/data'
import { available, estimateRange, money, shareSizeLabel } from '@/lib/format'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ checkout?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getMeatProduct((await params).slug)
  if (!p) return {}
  return { title: p.title, description: p.summary, alternates: { canonical: `/meat-shares/${p.slug}` } }
}

export default async function MeatShareDetail({ params, searchParams }: Props) {
  const [{ slug }, { checkout }] = await Promise.all([params, searchParams])
  const product = await getMeatProduct(slug)
  if (!product) notFound()
  const est = estimateRange(product)
  const left = available(product)

  const breakdown =
    product.pricingModel === 'hanging_weight'
      ? [
          { label: 'Price per lb (hanging weight)', value: money(product.pricePerLbCents, true) },
          { label: 'Typical hanging weight', value: `${product.estWeightLbsMin}–${product.estWeightLbsMax} lbs` },
          { label: 'Processing', value: money(product.processingFeeCents) },
          { label: 'Estimated total', value: `${money(est.min)}–${money(est.max)}` },
          { label: 'Deposit (applied to total)', value: money(product.depositCents) },
        ]
      : [
          { label: 'Package price', value: money(product.fixedPriceCents) },
          { label: 'Approximate weight', value: `${product.estWeightLbsMin} lbs` },
        ]

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-12 lg:flex-row lg:gap-16">
      <div className="flex flex-1 flex-col gap-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
          <Image src={product.image} alt={`${product.title} — ranch-raised beef cuts`} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-3">
          <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
            <Link href="/meat-shares" className="hover:text-primary">
              Meat shares
            </Link>{' '}
            / {shareSizeLabel[product.shareSize]}
          </nav>
          <ExampleBadge status={product.status} className="self-start" />
          <h1 className="text-4xl leading-tight font-medium text-primary md:text-5xl">{product.title}</h1>
          <p className="text-pretty text-lg leading-relaxed">{product.description}</p>
        </div>
        <InventoryMeter product={product} />
        <section className="flex flex-col gap-3">
          <h2 className="text-2xl font-medium text-primary">Pricing breakdown</h2>
          <dl className="flex flex-col">
            {breakdown.map((b) => (
              <div key={b.label} className="flex items-baseline justify-between gap-4 border-b border-border py-3">
                <dt className="text-muted-foreground">{b.label}</dt>
                <dd className="text-right font-semibold">{b.value}</dd>
              </div>
            ))}
          </dl>
          {!est.isFinal && (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Final price = hanging weight × price per lb + processing, minus your deposit. You see the exact figure before paying the balance.{' '}
              <Link href="/meat-shares#how-it-works" className="text-primary underline underline-offset-4">
                How hanging weight works
              </Link>
            </p>
          )}
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-2xl font-medium text-primary">Pickup</h2>
          <p className="leading-relaxed text-muted-foreground">{product.fulfillment}</p>
        </section>
      </div>

      <aside className="w-full lg:sticky lg:top-24 lg:w-[26rem] lg:self-start">
        <div className="flex flex-col gap-5 rounded-sm border border-border bg-card p-5 md:p-6">
          {checkout === 'cancelled' && (
            <PendingNotice title="Checkout cancelled">No payment was taken. Your hold is released automatically.</PendingNotice>
          )}
          {left > 0 && product.status === 'published' ? (
            <>
              <h2 className="text-2xl font-medium text-primary">Reserve your share</h2>
              <MeatShareForm
                slug={product.slug}
                maxQty={left}
                depositCents={product.depositCents}
                estMinCents={est.min}
                estMaxCents={est.max}
                isFixed={est.isFinal}
              />
            </>
          ) : (
            <>
              <h2 className="text-2xl font-medium text-primary">{left === 0 ? 'Sold out — join the waitlist' : 'Hear when this opens'}</h2>
              {product.status !== 'published' && (
                <PendingNotice title="Example offering">
                  Pricing and availability are pending owner confirmation, so reservations are not open yet.
                </PendingNotice>
              )}
              <WaitlistForm kind="meat" slug={product.slug} />
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
