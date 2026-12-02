export const reasonOptions = ['Event supplies', 'Ranch tour', 'Something else'] as const
export type Reason = typeof reasonOptions[number]
export type Intake = { id: string; reason: Reason; name: string; details: string; email: string; phone: string; consent: boolean }
export type Step = 'reason' | 'name' | 'details' | 'date' | 'guests' | 'email' | 'phone'
export function intakeSteps(reason?: Reason): Step[] {
  return reason === 'Ranch tour'
    ? ['reason', 'name', 'date', 'guests', 'details', 'email', 'phone']
    : reason === 'Event supplies'
      ? ['reason', 'name', 'details', 'date', 'guests', 'email', 'phone']
      : ['reason', 'name', 'details', 'email', 'phone']
}
export function question(step: Step, reason?: Reason, name?: string) {
  switch (step) {
    case 'reason': return 'Hi there! Welcome to Spitting Moose Ranch. I’m AURA, your ranch concierge. Are you looking for supplies for an upcoming event, interested in scheduling a tour of the ranch, or is there something else I can help you with?'
    case 'name': return 'I’d be happy to help! What’s your first and last name?'
    case 'details': return reason === 'Event supplies' ? `Nice to meet you, ${name}! What supplies are you looking for?` : reason === 'Ranch tour' ? 'Is there anything in particular you’d like to see during your visit?' : `Nice to meet you, ${name}! What can we help you with?`
    case 'date': return reason === 'Ranch tour' ? `Nice to meet you, ${name}! When would you like to visit? It’s fine if your dates are flexible.` : 'What date are you planning your event for? Flexible dates are welcome, too.'
    case 'guests': return reason === 'Ranch tour' ? 'How many people would be joining you for the tour?' : 'About how many people are you planning for?'
    case 'email': return 'Thanks for sharing! With your permission, I’ll pass your inquiry to the ranch team so they can follow up. What’s the best email address to reach you?'
    case 'phone': return 'And what’s the best phone number for the ranch team to reach you?'
  }
}
export function validateAnswer(step: Step, value: string): string | null {
  const v = value.trim()
  if (step === 'reason') return reasonOptions.some(r => r === v) ? null : 'Please choose one of the options.'
  if (step === 'name') return v.length <= 120 && v.split(/\s+/).filter(s => /\p{L}/u.test(s)).length >= 2 ? null : 'Could you please enter your first and last name?'
  if (step === 'details') return v.length >= 3 && v.length <= 2000 ? null : 'Please tell me a little more about what you need.'
  if (step === 'date') return v.length >= 3 && v.length <= 150 ? null : 'What date or season works for you? You can also say you’re flexible.'
  if (step === 'guests') return v.length > 0 && v.length <= 100 ? null : 'About how many guests are you expecting? An estimate is fine.'
  if (step === 'email') return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : 'Could you check that email address and try again?'
  const digits = v.replace(/\D/g, '')
  return /^[+\d\s().-]+$/.test(v) && digits.length >= 7 && digits.length <= 15 && v.length <= 40 ? null : 'Could you enter a valid phone number, including the area code?'
}
export function isIntake(x: unknown): x is Intake {
  if (!x || typeof x !== 'object') return false
  const p = x as Record<string, unknown>
  return typeof p.id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(p.id) && p.consent === true && (['reason','name','details','email','phone'] as const).every(step => typeof p[step] === 'string' && validateAnswer(step, p[step] as string) === null)
}
