import 'server-only'
import { cache } from 'react'
import { createSupabaseServerClient, supabaseLive } from '@/lib/supabase/server'
import {
  defaultSiteContent,
  demoEvents,
  demoExperiences,
  demoGallery,
  demoKnowledge,
  demoMeatProducts,
} from '@/lib/demo-content'
import type {
  Experience,
  GalleryImage,
  KnowledgeEntry,
  MeatProduct,
  SeasonalEvent,
  SiteContent,
  Testimonial,
} from '@/lib/types'

type Row = Record<string, unknown>

function toExperience(r: Row): Experience {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: r.category as Experience['category'],
    summary: String(r.summary ?? ''),
    description: String(r.description ?? ''),
    image: String(r.image_url ?? '/images/hero-ranch.png'),
    durationMinutes: (r.duration_minutes as number | null) ?? null,
    priceCents: (r.price_cents as number | null) ?? null,
    priceUnit: (r.price_unit as Experience['priceUnit']) ?? 'per_person',
    depositCents: (r.deposit_cents as number | null) ?? null,
    capacityMin: Number(r.capacity_min ?? 1),
    capacityMax: Number(r.capacity_max ?? 1),
    minAge: (r.min_age as number | null) ?? null,
    requirements: (r.requirements as string[] | null) ?? [],
    waiverRequired: Boolean(r.waiver_required),
    availability: (r.availability as Experience['availability']) ?? 'by_request',
    seasonLabel: (r.season_label as string | null) ?? null,
    status: (r.status as Experience['status']) ?? 'draft',
  }
}

function toProduct(r: Row): MeatProduct {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    livestock: r.livestock as MeatProduct['livestock'],
    shareSize: r.share_size as MeatProduct['shareSize'],
    summary: String(r.summary ?? ''),
    description: String(r.description ?? ''),
    image: String(r.image_url ?? '/images/meat-share.png'),
    pricingModel: r.pricing_model as MeatProduct['pricingModel'],
    pricePerLbCents: (r.price_per_lb_cents as number | null) ?? null,
    fixedPriceCents: (r.fixed_price_cents as number | null) ?? null,
    estWeightLbsMin: (r.est_weight_lbs_min as number | null) ?? null,
    estWeightLbsMax: (r.est_weight_lbs_max as number | null) ?? null,
    processingFeeCents: Number(r.processing_fee_cents ?? 0),
    depositCents: Number(r.deposit_cents ?? 0),
    inventoryTotal: Number(r.inventory_total ?? 0),
    inventoryReserved: Number(r.inventory_reserved ?? 0),
    seasonLabel: (r.season_label as string | null) ?? null,
    fulfillment: String(r.fulfillment ?? ''),
    status: (r.status as MeatProduct['status']) ?? 'draft',
  }
}

/** True when the site is running on editable demonstration content rather than live ranch data. */
export async function usingDemoContent() {
  return !(await supabaseLive())
}

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return defaultSiteContent
  const { data } = await supabase.from('site_content').select('key, value')
  if (!data?.length) return defaultSiteContent
  const overrides = Object.fromEntries(data.map((r) => [r.key, r.value]))
  return { ...defaultSiteContent, ...overrides }
})

export const getExperiences = cache(async (): Promise<Experience[]> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return demoExperiences
  const { data, error } = await supabase
    .from('experiences')
    .select('*')
    .in('status', ['published', 'example'])
    .order('sort_order')
  if (error) {
    console.error('[data] experiences', error.message)
    return []
  }
  return data.length ? data.map(toExperience) : demoExperiences
})

export async function getExperience(slug: string) {
  return (await getExperiences()).find((e) => e.slug === slug) ?? null
}

export const getMeatProducts = cache(async (): Promise<MeatProduct[]> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return demoMeatProducts
  const { data, error } = await supabase
    .from('meat_products')
    .select('*')
    .in('status', ['published', 'example'])
    .order('sort_order')
  if (error) {
    console.error('[data] meat_products', error.message)
    return []
  }
  return data.length ? data.map(toProduct) : demoMeatProducts
})

export async function getMeatProduct(slug: string) {
  return (await getMeatProducts()).find((p) => p.slug === slug) ?? null
}

export const getEvents = cache(async (): Promise<SeasonalEvent[]> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return demoEvents
  const { data } = await supabase
    .from('events')
    .select('*')
    .in('status', ['published', 'example'])
    .order('starts_at')
  return data?.length ? data.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    dateLabel: String(r.date_label ?? 'Date to be announced'),
    description: String(r.description ?? ''),
    image: String(r.image_url ?? '/images/seasonal.png'),
    status: r.status,
  })) : demoEvents
})

/** Only owner-approved testimonials. Never fabricated. */
export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []
  const { data } = await supabase.from('testimonials').select('*').eq('approved', true)
  return (data ?? []).map((r) => ({
    id: String(r.id),
    quote: String(r.quote),
    author: String(r.author),
    context: (r.context as string | null) ?? null,
    verified: true,
  }))
})

export const getGallery = cache(async (): Promise<GalleryImage[]> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return demoGallery
  const { data } = await supabase.from('gallery_images').select('*').order('sort_order')
  return data?.length
    ? data.map((r) => ({ id: String(r.id), src: String(r.image_url), alt: String(r.alt) }))
    : demoGallery
})

export const getKnowledge = cache(async (): Promise<KnowledgeEntry[]> => {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return demoKnowledge
  const { data } = await supabase.from('knowledge_entries').select('*')
  return (data ?? []).map((r) => ({
    id: String(r.id),
    topic: String(r.topic),
    question: String(r.question),
    answer: String(r.answer),
    verified: Boolean(r.verified),
  }))
})
