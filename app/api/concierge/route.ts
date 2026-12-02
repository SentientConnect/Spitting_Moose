import { createAgentUIStreamResponse } from 'ai'
import { conciergeAgent, type ConciergeMessage } from '@/lib/concierge'

export const maxDuration = 30

const WINDOW_MS = 60_000
const LIMIT = 12
const hits = new Map<string, number[]>()

function rateLimited(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(key, recent)
  return recent.length > LIMIT
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anon'
  if (rateLimited(ip)) return new Response('Too many messages. Please wait a minute.', { status: 429 })

  let body: { messages?: ConciergeMessage[] }
  try {
    body = await req.json()
  } catch {
    return new Response('Invalid request', { status: 400 })
  }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : []
  const size = JSON.stringify(messages).length
  if (!messages.length || size > 40_000) return new Response('Conversation too long', { status: 413 })

  return createAgentUIStreamResponse({ agent: conciergeAgent, uiMessages: messages })
}
