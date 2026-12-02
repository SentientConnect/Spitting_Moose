import Image from 'next/image'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { TEEPEE_PATH } from '@/lib/teepee'
import { cn } from '@/lib/utils'

export function FutureLabel({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-2 rounded-sm border border-gold/70 bg-gold/20 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-widest text-gold',
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-gold" />
      Future Experience
    </span>
  )
}

export function TeepeeFeature() {
  return (
    <section aria-labelledby="teepee-feature-title" className="relative isolate overflow-hidden bg-night text-night-foreground">
      <Image
        src="/images/teepee-pond-night.jpg"
        alt="Conceptual rendering of a lantern-lit canvas teepee beside the ranch pond under a starry sky, with a campfire and rustic chairs"
        fill
        sizes="100vw"
        className="-z-10 object-cover object-[30%_center]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/70 to-night/10" />
      <div className="mx-auto flex min-h-[44rem] max-w-6xl flex-col justify-end gap-6 px-5 pb-12 pt-40 md:min-h-[48rem] md:pb-20">
        <FutureLabel className="animate-rise" />
        <h2
          id="teepee-feature-title"
          className="animate-rise max-w-2xl text-balance font-serif text-4xl font-medium leading-tight md:text-6xl"
          style={{ animationDelay: '80ms' }}
        >
          Escape the Ordinary. Sleep Under the Stars.
        </h2>
        <p className="animate-rise max-w-xl text-pretty leading-relaxed text-night-foreground/85 md:text-lg" style={{ animationDelay: '160ms' }}>
          {"We're exploring a pondside teepee retreat on the ranch — firelit evenings, a sky full of stars and morning coffee over still water. Join the waitlist to help shape it."}
        </p>
        <div className="animate-rise flex flex-col gap-3 sm:flex-row" style={{ animationDelay: '240ms' }}>
          <Link href={`${TEEPEE_PATH}#waitlist`} className={cn(buttonVariants({ size: 'lg' }), 'h-12 bg-gold px-6 text-base text-gold-foreground hover:bg-gold/90')}>
            Join the Waitlist
          </Link>
          <Link
            href={TEEPEE_PATH}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'h-12 border-night-foreground/50 bg-transparent px-6 text-base text-night-foreground hover:bg-night-foreground/10 hover:text-night-foreground',
            )}
          >
            Explore the Experience
          </Link>
        </div>
        <p className="text-xs text-night-foreground/70">Conceptual rendering · In development, subject to feasibility and approvals</p>
      </div>
    </section>
  )
}
