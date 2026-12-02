export type ContentStatus = 'draft' | 'example' | 'published'

export type ExperienceCategory =
  | 'horseback'
  | 'tour'
  | 'outdoor'
  | 'education'
  | 'private-event'
  | 'seasonal'
  | 'group'

export interface Experience {
  id: string
  slug: string
  title: string
  category: ExperienceCategory
  summary: string
  description: string
  image: string
  durationMinutes: number | null
  priceCents: number | null
  priceUnit: 'per_person' | 'per_group' | 'quote'
  depositCents: number | null
  capacityMin: number
  capacityMax: number
  minAge: number | null
  requirements: string[]
  waiverRequired: boolean
  availability: 'scheduled' | 'by_request' | 'seasonal'
  seasonLabel: string | null
  status: ContentStatus
}

export interface ExperienceSession {
  id: string
  experienceId: string
  startsAt: string
  capacity: number
  booked: number
}

export type Livestock = 'beef' | 'pork' | 'lamb' | 'poultry'
export type ShareSize = 'whole' | 'half' | 'quarter' | 'package'

export interface MeatProduct {
  id: string
  slug: string
  title: string
  livestock: Livestock
  shareSize: ShareSize
  summary: string
  description: string
  image: string
  pricingModel: 'hanging_weight' | 'fixed'
  pricePerLbCents: number | null
  fixedPriceCents: number | null
  estWeightLbsMin: number | null
  estWeightLbsMax: number | null
  processingFeeCents: number
  depositCents: number
  inventoryTotal: number
  inventoryReserved: number
  seasonLabel: string | null
  fulfillment: string
  status: ContentStatus
}

export interface SeasonalEvent {
  id: string
  title: string
  dateLabel: string
  description: string
  image: string
  status: ContentStatus
}

export interface Testimonial {
  id: string
  quote: string
  author: string
  context: string | null
  verified: boolean
}

export interface KnowledgeEntry {
  id: string
  topic: string
  question: string
  answer: string
  verified: boolean
}

export interface GalleryImage {
  id: string
  src: string
  alt: string
}

export interface SiteContent {
  heroHeadline: string
  heroSubtext: string
  welcomeHeading: string
  welcomeBody: string
  landHeading: string
  landBody: string
  landPrinciples: { title: string; body: string }[]
  newsletterHeading: string
  newsletterBody: string
}

export type ActionResult = {
  status: 'idle' | 'success' | 'pending' | 'error'
  message: string
  fieldErrors?: Record<string, string[] | undefined>
  redirectUrl?: string
}

export const initialActionResult: ActionResult = { status: 'idle', message: '' }
