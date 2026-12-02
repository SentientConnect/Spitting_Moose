import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Clock, Users } from 'lucide-react'
import { ExampleBadge } from '@/components/site/notices'
import { categoryLabel, duration, experiencePriceLabel } from '@/lib/format'
import type { Experience } from '@/lib/types'

export function ExperienceCard({ experience }: { experience: Experience }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-sm border border-border bg-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={experience.image}
          alt=""
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="eyebrow text-accent">{categoryLabel[experience.category]}</p>
          <ExampleBadge status={experience.status} />
        </div>
        <h3 className="text-2xl font-medium text-primary">
          <Link href={`/experiences/${experience.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            <span className="relative">{experience.title}</span>
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{experience.summary}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-sm text-foreground/80">
          <span className="flex items-center gap-1.5">
            <Clock className="size-4 text-accent" aria-hidden />
            {duration(experience.durationMinutes)}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="size-4 text-accent" aria-hidden />
            {experience.capacityMin}–{experience.capacityMax} guests
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3">
          <p className="font-semibold text-foreground">{experiencePriceLabel(experience)}</p>
          <ArrowUpRight className="size-5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </div>
      </div>
    </article>
  )
}
