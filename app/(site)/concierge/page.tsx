import type { Metadata } from 'next'
import { AuraIntake } from '@/components/concierge/aura-intake'
import { ConciergeChat } from '@/components/concierge/concierge-chat'
import { integrations } from '@/lib/integrations'

export const metadata: Metadata = {
  title: 'Ranch Concierge',
  description: 'Ask about experiences, meat shares, pickup and what to bring.',
  alternates: { canonical: '/concierge' },
}

export default function ConciergePage() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-5 px-5 py-10">
      <div className="flex flex-col gap-2">
        <p className="eyebrow text-accent">Ranch concierge</p>
        <h1 className="text-4xl font-medium text-primary">Meet AURA</h1>
      </div>
      <AuraIntake />
      {(integrations.auraGenesis || Boolean(process.env.AI_GATEWAY_API_KEY)) && <details className="rounded-sm border border-border p-4">
        <summary className="cursor-pointer font-medium text-primary">Ask other ranch questions (AI preview)</summary>
        <div className="mt-4"><ConciergeChat /></div>
      </details>}
      <p className="text-xs leading-relaxed text-muted-foreground">
        The ranch team will personally confirm pricing, availability and any reservations. No booking or payment is made through this conversation.
      </p>
    </section>
  )
}
