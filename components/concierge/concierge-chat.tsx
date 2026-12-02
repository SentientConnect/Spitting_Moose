'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { ArrowUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ConciergeMessage } from '@/lib/concierge'
import { cn } from '@/lib/utils'

const suggestions = [
  'I need supplies for an event.',
  'I would love to schedule a ranch tour.',
  'I have another question.',
]

function renderText(text: string) {
  const parts = text.split(/(\/(?:experiences|meat-shares|contact)[\w/-]*)/g)
  return parts.map((p, i) =>
    p.startsWith('/') ? (
      <a key={i} href={p} className="font-semibold text-primary underline underline-offset-4">
        {p}
      </a>
    ) : (
      <span key={i}>{p}</span>
    ),
  )
}

export function ConciergeChat() {
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const { messages, sendMessage, status, error } = useChat<ConciergeMessage>({
    transport: new DefaultChatTransport({ api: '/api/concierge' }),
  })
  const busy = status === 'submitted' || status === 'streaming'

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages])

  function submit(text: string) {
    const t = text.trim()
    if (!t || busy) return
    sendMessage({ text: t.slice(0, 1000) })
    setInput('')
  }

  return (
    <div className="flex min-h-[70svh] flex-col rounded-sm border border-border bg-card">
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4" role="log" aria-live="polite" aria-label="Conversation">
        {messages.length === 0 && (
          <div className="flex flex-col gap-4 py-6">
            <p className="font-serif text-2xl text-primary">Hi there! I’m AURA. Welcome to Spitting Moose Ranch!</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Are you looking for supplies for an upcoming event, or would you like to schedule a tour to see the ranch? I’d love to help.
            </p>
            <div className="flex flex-col gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submit(s)}
                  className="min-h-11 rounded-sm border border-border px-4 py-2 text-left text-sm hover:border-primary hover:text-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m) => {
          const text = m.parts
            .filter((p) => p.type === 'text')
            .map((p) => p.text)
            .join('')
          const escalated = m.parts.some(
            (p) => p.type === 'tool-escalateToStaff' && p.state === 'output-available' && p.output.recorded,
          )
          if (!text && !escalated) return null
          return (
            <div key={m.id} className={cn('flex flex-col gap-2', m.role === 'user' ? 'items-end' : 'items-start')}>
              {text && (
                <div
                  className={cn(
                    'max-w-[88%] rounded-sm px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap',
                    m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground',
                  )}
                >
                  {m.role === 'assistant' ? renderText(text) : text}
                </div>
              )}
              {escalated && <p className="text-xs font-medium text-accent">Passed to ranch staff — expect a reply by email.</p>}
            </div>
          )
        })}
        {status === 'submitted' && <p className="text-sm text-muted-foreground">Checking with the ranch…</p>}
        {error && <p className="text-sm text-destructive">Something went wrong. Please try again, or use the contact page.</p>}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit(input)
        }}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <label htmlFor="concierge-input" className="sr-only">
          Your question
        </label>
        <textarea
          id="concierge-input"
          rows={1}
          value={input}
          maxLength={1000}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault()
              submit(input)
            }
          }}
          placeholder="Ask about rides, tours, shares…"
          className="min-h-12 flex-1 resize-none rounded-sm border border-input bg-background px-3 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground disabled:opacity-40"
          aria-label="Send"
        >
          <ArrowUp className="size-5" aria-hidden />
        </button>
      </form>
    </div>
  )
}
