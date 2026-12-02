import 'server-only'

export function supabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
}

export function supabaseAnonKey() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.SUPABASE_ANON_KEY
  )
}

export const integrations = {
  get supabase() {
    return Boolean(supabaseUrl() && supabaseAnonKey())
  },
  get supabaseAdmin() {
    return Boolean(supabaseUrl() && process.env.SUPABASE_SERVICE_ROLE_KEY)
  },
  get stripe() {
    return Boolean(process.env.STRIPE_SECRET_KEY)
  },
  get stripeWebhook() {
    return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET)
  },
  get resend() {
    return Boolean(process.env.RESEND_API_KEY)
  },
  get sms() {
    return Boolean(process.env.SMS_PROVIDER_API_KEY)
  },
  get auraGenesis() {
    return Boolean(process.env.AURA_GENESIS_ENDPOINT && process.env.AURA_GENESIS_API_KEY)
  },
}

export type IntegrationKey = 'supabase' | 'stripe' | 'resend' | 'sms' | 'auraGenesis'

export function integrationSummary() {
  return [
    { key: 'supabase', label: 'Supabase (database, auth, storage)', ready: integrations.supabase },
    { key: 'stripe', label: 'Stripe payments', ready: integrations.stripe },
    { key: 'stripeWebhook', label: 'Stripe webhook verification', ready: integrations.stripeWebhook },
    { key: 'resend', label: 'Resend transactional email', ready: integrations.resend },
    { key: 'sms', label: 'SMS provider', ready: integrations.sms },
    { key: 'auraGenesis', label: 'AURA Genesis® concierge', ready: integrations.auraGenesis },
  ] as const
}

export function pendingMessage(service: string) {
  return `${service} is not connected yet. Nothing was charged or saved — this step activates once the ranch connects ${service}.`
}
