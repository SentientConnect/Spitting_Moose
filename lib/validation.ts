import { z } from 'zod'
import { budgetValues, seasonValues, stayValues } from '@/lib/teepee'

const name = z.string().trim().min(2, 'Please enter your name').max(120)
const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254)
const phone = z
  .string()
  .trim()
  .max(30)
  .regex(/^[0-9+().\-\s]*$/, 'Use digits and + ( ) - only')
  .optional()
  .transform((v) => v || null)
const checkbox = z
  .union([z.literal('on'), z.literal('true'), z.null(), z.undefined()])
  .transform((v) => v === 'on' || v === 'true')

export const newsletterSchema = z.object({
  email,
  consent: checkbox.refine(Boolean, 'Please confirm you would like to receive ranch letters'),
})

export const inquirySchema = z.object({
  name,
  email,
  phone,
  topic: z.string().trim().max(80).optional().transform((v) => v || null),
  message: z.string().trim().min(10, 'Tell us a little more (10+ characters)').max(4000),
})

export const reservationSchema = z.object({
  experienceSlug: z.string().trim().min(1).max(120),
  name,
  email,
  phone,
  partySize: z.coerce.number().int('Whole numbers only').min(1).max(200),
  preferredDate: z
    .string()
    .trim()
    .optional()
    .transform((v) => v || null)
    .refine((v) => !v || (!Number.isNaN(Date.parse(v)) && new Date(v) >= new Date(new Date().toDateString())), 'Choose a future date'),
  notes: z.string().trim().max(2000).optional().transform((v) => v || null),
  requirementsAck: checkbox.refine(Boolean, 'Please confirm you have read the requirements'),
  smsConsent: checkbox,
  marketingConsent: checkbox,
})

export const meatReservationSchema = z.object({
  productSlug: z.string().trim().min(1).max(120),
  quantity: z.coerce.number().int('Whole numbers only').min(1, 'At least 1').max(4, 'Maximum 4 per order'),
  name,
  email,
  phone,
  cutInstructions: z.string().trim().max(2000).optional().transform((v) => v || null),
  weightAck: checkbox.refine(Boolean, 'Please confirm you understand hanging-weight pricing'),
  marketingConsent: checkbox,
})

export const waitlistSchema = z.object({
  kind: z.enum(['experience', 'meat']),
  itemSlug: z.string().trim().min(1).max(120),
  name,
  email,
  phone,
})

export const teepeeWaitlistSchema = z.object({
  name,
  email,
  phone,
  guests: z.coerce.number({ message: 'Choose the number of guests' }).int().min(1, 'At least 1 guest').max(8, 'Up to 8 guests'),
  preferredSeason: z.enum(seasonValues, { message: 'Choose a season' }),
  stayLength: z.enum(stayValues, { message: 'Choose a length of stay' }),
  budgetBand: z
    .union([z.enum(budgetValues), z.literal(''), z.null(), z.undefined()])
    .transform((v) => (v ? v : null)),
  launchUpdates: checkbox,
})

export const waiverSchema = z.object({
  experienceSlug: z.string().trim().min(1).max(120),
  participantName: name,
  isMinor: checkbox,
  guardianName: z.string().trim().max(120).optional().transform((v) => v || null),
  signature: name,
  agree: checkbox.refine(Boolean, 'You must agree to the waiver to participate'),
}).refine((d) => !d.isMinor || (d.guardianName && d.guardianName.length >= 2), {
  path: ['guardianName'],
  message: 'A parent or guardian must sign for minors',
})

export const signInSchema = z.object({ email, password: z.string().min(8, 'At least 8 characters').max(128) })
export const signUpSchema = signInSchema.extend({ fullName: name })

export function formToObject(fd: FormData) {
  const obj: Record<string, FormDataEntryValue | null> = {}
  for (const [k, v] of fd.entries()) obj[k] = v
  return obj
}

export function isBot(fd: FormData) {
  return Boolean(fd.get('company'))
}
