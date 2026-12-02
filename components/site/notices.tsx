import { Info } from 'lucide-react'
import type { ContentStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ExampleBadge({ status, className }: { status: ContentStatus; className?: string }) {
  if (status === 'published') return null
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sm border border-gold/60 bg-gold/15 px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-accent',
        className,
      )}
    >
      {status === 'example' ? 'Example · pending owner confirmation' : 'Draft'}
    </span>
  )
}

export function PendingNotice({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      role="note"
      className={cn('flex gap-3 rounded-sm border border-gold/60 bg-gold/10 p-4 text-sm text-foreground', className)}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
      <div className="flex flex-col gap-1 leading-relaxed">
        <p className="font-semibold">{title}</p>
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  )
}

export function DemoContentBanner() {
  return (
    <div className="bg-accent text-accent-foreground">
      <p className="mx-auto max-w-6xl px-5 py-2 text-center text-xs leading-relaxed">
        Preview build: offerings, prices and dates shown are editable examples pending ranch owner confirmation.
      </p>
    </div>
  )
}
