import type { Metadata } from 'next'
import { ExperienceCard } from '@/components/experiences/experience-card'
import { PageIntro } from '@/components/site/page-intro'
import { getExperiences } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Ranch Experiences',
  description: 'Horseback rides, working-ranch tours, agricultural workshops, private events and group reservations in Colorado.',
  alternates: { canonical: '/experiences' },
}

export default async function ExperiencesPage() {
  const experiences = await getExperiences()
  return (
    <>
      <PageIntro
        eyebrow="Experiences"
        title="Time on a working Colorado ranch"
        body="Every experience is hosted by the ranch team. Choose a scheduled outing or send a request for private and group visits."
        image="/images/horseback.png"
      />
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="sr-only">All experiences</h2>
        {experiences.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {experiences.map((e) => (
              <ExperienceCard key={e.id} experience={e} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">New experiences are being scheduled. Check back soon.</p>
        )}
      </section>
    </>
  )
}
