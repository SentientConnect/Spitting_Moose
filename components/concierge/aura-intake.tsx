'use client'
import { useRef, useState, useEffect } from 'react'
import { ArrowUp, MessageCircle } from 'lucide-react'
import { question, reasonOptions, validateAnswer, intakeSteps, type Intake, type Reason } from '@/lib/aura-intake'
import { cn } from '@/lib/utils'

type Message = {role:'assistant'|'user'; text:string}
export function AuraIntake() {
  const [step,setStep] = useState(0)
  const [answers,setAnswers] = useState<Partial<Intake> & {date?: string; guests?: string}>({})
  const steps = intakeSteps(answers.reason)
  const [messages,setMessages] = useState<Message[]>([{role:'assistant',text:question('reason')}])
  const [input,setInput] = useState('')
  const [consent,setConsent] = useState(false)
  const [busy,setBusy] = useState(false)
  const [done,setDone] = useState(false)
  const [error,setError] = useState('')
  const requestId = useRef('')
  const bottom = useRef<HTMLDivElement>(null)
  useEffect(()=>{if(messages.length>1) bottom.current?.scrollIntoView({behavior:'smooth',block:'nearest'})},[messages,busy,error])
  async function advance(value:string) {
    if(busy || done) return
    const current = steps[step]
    const v=value.trim()
    const invalid=validateAnswer(current,v)
    if(invalid){setError(invalid);return}
    if(current==='email' && !consent){setError('Please agree to being contacted about your inquiry before continuing.');return}
    setError('')
    const next = {...answers,[current]:v}
    if(current==='phone') {
      setBusy(true)
      requestId.current ||= crypto.randomUUID()
      try {
        const details = [next.details, next.date && `Preferred date: ${next.date}`, next.guests && `Guests: ${next.guests}`].filter(Boolean).join('\n')
        const response=await fetch('/api/aura/intake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...next,details,id:requestId.current,consent})})
        const result=await response.json()
        if(!response.ok || !result.recorded) {setError(result.error || 'Your inquiry was not saved. Please try again.');return}
        setMessages(prev=>[...prev,{role:'user',text:v},{role:'assistant',text:result.emailSent===true ? 'Thank you! Your inquiry is with the ranch team, and your confirmation email is on its way. Someone from our team will reach out shortly. The ranch will personally confirm any pricing and availability.' : 'Thank you! Your inquiry is safely with the ranch team. Someone will reach out shortly. Your confirmation email is still pending.'}])
        setDone(true);setInput('');setAnswers({})
      } catch {setError('I couldn’t reach the ranch’s system. Please try again.')} finally {setBusy(false)}
      return
    }
    setAnswers(next);setInput('');setStep(step+1)
    setMessages(prev=>[...prev,{role:'user',text:v},{role:'assistant',text:question(intakeSteps(next.reason as Reason)[step+1],next.reason as Reason,next.name?.split(/\s+/)[0])}])
  }
  function reset(){setStep(0);setAnswers({});setMessages([{role:'assistant',text:question('reason')}]);setConsent(false);setInput('');setDone(false);setError('');requestId.current=''}
  const current=steps[step]
  return <div className="flex min-h-[65svh] flex-col rounded-sm border border-border bg-card">
    <div className="flex items-center gap-3 border-b border-border px-4 py-3"><span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><MessageCircle className="size-5"/></span><div><p className="font-medium text-primary">AURA</p><p className="text-xs text-muted-foreground">Your ranch concierge</p></div></div>
    <div role="log" aria-label="AURA conversation" aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      {messages.map((m,i)=><div key={i} className={cn('max-w-[88%] rounded-sm px-4 py-3 text-sm leading-relaxed',m.role==='user'?'self-end bg-primary text-primary-foreground':'self-start bg-muted text-foreground')}>{m.text}</div>)}
      {!done && current==='reason' && <div className="flex flex-col gap-2">{reasonOptions.map(r=><button key={r} type="button" onClick={()=>advance(r)} className="min-h-11 rounded-sm border border-border px-4 text-left text-sm hover:border-primary hover:text-primary">{r}</button>)}</div>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {busy && <p className="text-sm text-muted-foreground">Sending your inquiry to the ranch…</p>}
      <div ref={bottom}/>
    </div>
    {done ? <button onClick={reset} className="m-4 min-h-11 rounded-sm border border-border text-sm">Start another inquiry</button> : current!=='reason' && <form onSubmit={e=>{e.preventDefault();advance(input)}} className="flex flex-col gap-2 border-t border-border p-3">
      {current==='email' && <label className="flex gap-2 text-xs leading-relaxed text-muted-foreground"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I agree to be contacted about this inquiry. <a href="/legal/privacy" className="underline">Privacy policy</a></label>}
      <div className="flex items-end gap-2"><label htmlFor="aura-answer" className="sr-only">Your answer</label><input id="aura-answer" type={current==='email'?'email':current==='phone'?'tel':'text'} autoComplete={current==='name'?'name':current==='email'?'email':current==='phone'?'tel':'off'} value={input} maxLength={current==='details'?2000:254} onChange={e=>setInput(e.target.value)} placeholder={current==='name'?'First and last name':current==='email'?'Email address':current==='phone'?'Phone number':current==='date'?'Preferred date or flexible':current==='guests'?'Approximate guest count':'Tell me a little more…'} disabled={busy} className="min-h-12 min-w-0 flex-1 rounded-sm border border-input bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"/><button disabled={busy||!input.trim()} type="submit" aria-label="Send" className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground disabled:opacity-40"><ArrowUp className="size-5"/></button></div>
      <button type="button" onClick={reset} disabled={busy} className="self-start text-xs text-muted-foreground underline">Start over</button>
    </form>}
  </div>
}
