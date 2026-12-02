import type { Experience, MeatProduct } from './types'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const usdCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function money(cents: number | null | undefined, precise = false) {
  if (cents == null) return '—'
  return (precise ? usdCents : usd).format(cents / 100)
}

export function duration(minutes: number | null) {
  if (!minutes) return 'Varies'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} hr ${m} min` : `${h} hr${h > 1 ? 's' : ''}`
}

export function experiencePriceLabel(exp: Experience) {
  if (exp.priceUnit === 'quote' || exp.priceCents == null) return 'Quoted by request'
  return `${money(exp.priceCents)} ${exp.priceUnit === 'per_person' ? 'per person' : 'per group'}`
}

export function available(product: MeatProduct) {
  return Math.max(0, product.inventoryTotal - product.inventoryReserved)
}

/** Estimated range in cents. Weight-based products are NEVER final until weighed. */
export function estimateRange(product: MeatProduct) {
  if (product.pricingModel === 'fixed') {
    const total = (product.fixedPriceCents ?? 0) + product.processingFeeCents
    return { min: total, max: total, isFinal: true }
  }
  const rate = product.pricePerLbCents ?? 0
  return {
    min: rate * (product.estWeightLbsMin ?? 0) + product.processingFeeCents,
    max: rate * (product.estWeightLbsMax ?? 0) + product.processingFeeCents,
    isFinal: false,
  }
}

export const shareSizeLabel: Record<MeatProduct['shareSize'], string> = {
  whole: 'Whole share',
  half: 'Half share',
  quarter: 'Quarter share',
  package: 'Package',
}

export const categoryLabel: Record<Experience['category'], string> = {
  horseback: 'Horseback riding',
  tour: 'Guided tour',
  outdoor: 'Outdoor activity',
  education: 'Agricultural education',
  'private-event': 'Private event',
  seasonal: 'Seasonal',
  group: 'Group reservation',
}
