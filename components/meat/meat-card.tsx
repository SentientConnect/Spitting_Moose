import Link from 'next/link'
import { ExampleBadge } from '@/components/site/notices'
import { available, estimateRange, money, shareSizeLabel } from '@/lib/format'
import type { MeatProduct } from '@/lib/types'
import { cn } from '@/lib/utils'

export function InventoryMeter({ product }: { product: MeatProduct }) {
  const left = available(product)
  const pct = product.inventoryTotal ? (left / product.inventoryTotal) * 100 : 0
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs font-medium">
        <span className={cn(left === 0 ? 'text-destructive' : 'text-foreground/80')}>
          {left === 0 ? 'Sold out — waitlist open' : `${left} of ${product.inventoryTotal} available`}
        </span>
        {product.seasonLabel && <span className="text-muted-foreground">{product.seasonLabel}</span>}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function MeatCard({ product }: { product: MeatProduct }) {
  const est = estimateRange(product)
  return (
    <article className="relative flex flex-col gap-4 rounded-sm border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="eyebrow text-accent">{shareSizeLabel[product.shareSize]}</p>
        <ExampleBadge status={product.status} />
      </div>
      <h3 className="text-2xl font-medium text-primary">
        <Link href={`/meat-shares/${product.slug}`} className="after:absolute after:inset-0">
          {product.title}
        </Link>
      </h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{product.summary}</p>
      <dl className="grid grid-cols-2 gap-3 border-y border-border py-3 text-sm">
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">{est.isFinal ? 'Price' : 'Estimated total'}</dt>
          <dd className="font-semibold">
            {est.isFinal ? money(est.min) : `${money(est.min)}–${money(est.max)}`}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-xs text-muted-foreground">Deposit to reserve</dt>
          <dd className="font-semibold">{money(product.depositCents)}</dd>
        </div>
      </dl>
      <InventoryMeter product={product} />
    </article>
  )
}
