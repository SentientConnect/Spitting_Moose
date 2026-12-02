import { cn } from '@/lib/utils'

export function SectionHeading({
  eyebrow,
  title,
  body,
  className,
  as: Tag = 'h2',
}: {
  eyebrow?: string
  title: string
  body?: string
  className?: string
  as?: 'h1' | 'h2'
}) {
  return (
    <div className={cn('flex max-w-2xl flex-col gap-3', className)}>
      {eyebrow && <p className="eyebrow text-accent">{eyebrow}</p>}
      <Tag className="text-3xl font-medium leading-tight text-primary md:text-5xl">{title}</Tag>
      {body && <p className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">{body}</p>}
    </div>
  )
}

/** Signature element: a stitched fence-rail divider. */
export function FenceRule({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('flex items-center gap-3 text-gold', className)}>
      <span className="h-px flex-1 bg-current opacity-60" />
      <span className="size-1.5 rotate-45 border border-current" />
      <span className="h-px flex-1 bg-current opacity-60" />
    </div>
  )
}
