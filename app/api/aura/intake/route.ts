import { isIntake } from '@/lib/aura-intake'
import { saveInquiry } from '@/lib/inquiries'

export const maxDuration = 30
const hits = new Map<string, number[]>()
function allowed(ip: string) {
  const now = Date.now()
  for (const [key, times] of hits) if (now - (times.at(-1) ?? 0) > 60000) hits.delete(key)
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 60000)
  if (recent.length >= 5) return false
  hits.set(ip, [...recent, now])
  return true
}
export async function POST(req: Request) {
  if (!allowed(req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown')) return Response.json({error:'Please try again in a minute.'}, {status:429})
  const origin = req.headers.get('origin')
  if (origin && origin !== new URL(req.url).origin) return Response.json({error:'Invalid origin.'}, {status:403})
  let raw: unknown
  try { const text = await req.text(); if (text.length > 10000) throw new Error(); raw = JSON.parse(text) } catch { return Response.json({error:'Invalid request.'}, {status:400}) }
  if (!isIntake(raw)) return Response.json({error:'Please check your details and consent.'}, {status:400})
  const {id, reason, name, details, email, phone} = raw
  const result = await saveInquiry({ id, source: 'concierge', name, email, phone, topic: reason, message: details, consent: true })
  return Response.json(result, { status: result.recorded ? 200 : 503 })
}
