import 'server-only'
import { ToolLoopAgent, tool, isStepCount, type InferAgentUIMessage } from 'ai'
import { z } from 'zod'
import { getExperiences, getKnowledge, getMeatProducts } from '@/lib/data'
import { available, estimateRange, experiencePriceLabel, money } from '@/lib/format'
import { integrations } from '@/lib/integrations'
import { saveInquiry } from '@/lib/inquiries'
import { siteConfig } from '@/lib/site'
import { createSupabaseAdminClient } from '@/lib/supabase/server'

const instructions = `You are AURA, the friendly ranch concierge for ${siteConfig.name}, a working ranch in Colorado.
Tone: warm, plain-spoken, concise — like a helpful ranch hand. Keep answers short and mobile-friendly.

Lead intake workflow (one question at a time):
- Ask whether the visitor needs supplies for an event, wants to schedule a ranch tour, or has another need. If they already stated their reason, do not ask again.
- After establishing the reason, ask for first and last name, then ask relevant questions about their needs (event date, guest count, supplies, or preferred tour date and group size). Do not imply availability.
- Once the need is understood, explain that contact details are used for ranch follow-up, then ask for email and phone. Never invent missing details. If they decline, continue helping without recording a lead.
- Immediately call captureLead once all fields are supplied and the visitor agrees to follow-up. Do not call it twice for the same inquiry. Report the actual saved/email status returned by the tool. Never claim a tour is booked.

Rules you must follow:
- Only state facts returned by your tools. Never invent prices, dates, availability, policies, addresses, or animal-care claims.
- Items marked "example" or "pending" are demonstration content awaiting owner confirmation — say so plainly.
- Knowledge entries marked unverified must not be presented as policy; say the ranch will confirm.
- Never confirm a booking, quote a final price, or promise a refund. Point guests to the booking page for the item (e.g. /experiences/<slug> or /meat-shares/<slug>).
- For medical, legal, safety-emergency, payment disputes, complaints, or anything you cannot answer from tools, offer to pass the question to staff and use the escalate tool once the guest agrees and gives a name and email.
- In an emergency, tell the guest to call 911.`

export const conciergeAgent = new ToolLoopAgent({
  model: 'anthropic/claude-haiku-5.5',
  instructions,
  stopWhen: isStepCount(6),
  tools: {
    listExperiences: tool({
      description: 'List ranch experiences with price, duration, capacity, requirements and status.',
      inputSchema: z.object({}),
      execute: async () =>
        (await getExperiences()).map((e) => ({
          slug: e.slug,
          title: e.title,
          status: e.status,
          price: experiencePriceLabel(e),
          durationMinutes: e.durationMinutes,
          capacity: `${e.capacityMin}-${e.capacityMax}`,
          minAge: e.minAge,
          season: e.seasonLabel,
          availability: e.availability,
          requirements: e.requirements,
          waiverRequired: e.waiverRequired,
          url: `/experiences/${e.slug}`,
        })),
    }),
    listMeatShares: tool({
      description: 'List meat shares with estimated pricing, deposit, inventory remaining, and status.',
      inputSchema: z.object({}),
      execute: async () =>
        (await getMeatProducts()).map((p) => {
          const est = estimateRange(p)
          return {
            slug: p.slug,
            title: p.title,
            status: p.status,
            pricing: est.isFinal ? money(est.min) : `estimated ${money(est.min)}-${money(est.max)} (final set by hanging weight)`,
            deposit: money(p.depositCents),
            remaining: available(p),
            season: p.seasonLabel,
            pickup: p.fulfillment,
            url: `/meat-shares/${p.slug}`,
          }
        }),
    }),
    searchKnowledge: tool({
      description: 'Look up ranch policies and FAQs (cancellations, what to bring, location, animals, pickup).',
      inputSchema: z.object({ query: z.string().max(200) }),
      execute: async ({ query }) => {
        const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 2)
        const entries = await getKnowledge()
        const scored = entries
          .map((k) => {
            const hay = `${k.topic} ${k.question} ${k.answer}`.toLowerCase()
            return { k, score: terms.reduce((s, t) => s + (hay.includes(t) ? 1 : 0), 0) }
          })
          .filter((x) => x.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 4)
        return scored.map(({ k }) => ({ question: k.question, answer: k.answer, verified: k.verified }))
      },
    }),
    captureLead: tool({
      description: 'Save a qualified inquiry and send a transactional confirmation after the visitor provides all details and agrees to follow-up.',
      inputSchema: z.object({
        firstName: z.string().trim().min(1).max(60),
        lastName: z.string().trim().min(1).max(60),
        email: z.string().email().max(254),
        phone: z.string().trim().max(40).refine(v => v.replace(/\D/g, '').length >= 7),
        reason: z.string().trim().min(2).max(120),
        details: z.string().trim().min(2).max(2000),
        agreedToFollowUp: z.literal(true),
      }),
      execute: async ({ firstName, lastName, email, phone, reason, details }) => {
        return saveInquiry({ source: 'concierge', name: `${firstName} ${lastName}`, email, phone, topic: reason, message: details, consent: true })
      },
    }),
    escalateToStaff: tool({
      description: 'Pass a guest question to ranch staff. Only call after the guest agrees and provides name and email.',
      inputSchema: z.object({
        name: z.string().min(2).max(120),
        email: z.string().email().max(254),
        question: z.string().min(5).max(2000),
      }),
      execute: async ({ name, email, question }) => {
        const admin = await createSupabaseAdminClient()
        if (!admin) {
          return { recorded: false, note: 'Staff hand-off is pending until the ranch database is connected. Ask the guest to use the contact page.' }
        }
        const { error } = await admin.from('inquiries').insert({ source: 'concierge', name, email, message: question, topic: 'Staff follow-up' })
        return error ? { recorded: false, note: 'Could not record. Suggest the contact page.' } : { recorded: true }
      },
    }),
  },
})

export type ConciergeMessage = InferAgentUIMessage<typeof conciergeAgent>

export const conciergeProvider = integrations.auraGenesis ? 'AURA Genesis®' : 'AI Gateway (interim)'
