import type { MetadataRoute } from 'next'
import { getExperiences, getMeatProducts } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [exps, meats] = await Promise.all([getExperiences(), getMeatProducts()])
  const fixed = ['/', '/experiences', '/meat-shares', '/concierge', '/contact', '/legal/privacy', '/legal/terms', '/legal/cancellations']
  return [
    ...fixed.map((p) => ({ url: absoluteUrl(p), changeFrequency: 'weekly' as const })),
    ...exps.map((e) => ({ url: absoluteUrl(`/experiences/${e.slug}`), changeFrequency: 'weekly' as const })),
    ...meats.map((m) => ({ url: absoluteUrl(`/meat-shares/${m.slug}`), changeFrequency: 'weekly' as const })),
  ]
}
