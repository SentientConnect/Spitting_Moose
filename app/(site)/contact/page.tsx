import type { Metadata } from 'next'
import { ContactForm } from '@/components/forms/contact-form'
import { PageIntro } from '@/components/site/page-intro'
import { siteConfig } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Questions about experiences, private events or meat shares? Reach Spitting Moose Ranch.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Send word to the ranch" body="We read every message and reply within a couple of working days — sooner outside calving and haying season." />
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-5 py-14 md:flex-row md:gap-16">
        <div className="flex flex-col gap-4 md:w-1/3">
          <h2 className="text-2xl font-medium text-primary">Finding us</h2>
          <p className="leading-relaxed text-muted-foreground">
            We&apos;re a working ranch in {siteConfig.location.region}. To protect our animals and family, the exact address is shared with confirmed guests.
          </p>
          {siteConfig.contact.email && (
            <a href={`mailto:${siteConfig.contact.email}`} className="font-medium text-primary underline underline-offset-4">
              {siteConfig.contact.email}
            </a>
          )}
          {siteConfig.contact.phone && (
            <a href={`tel:${siteConfig.contact.phone}`} className="font-medium text-primary underline underline-offset-4">
              {siteConfig.contact.phone}
            </a>
          )}
        </div>
        <div className="flex-1 rounded-sm border border-border bg-card p-5 md:p-8">
          <ContactForm />
        </div>
      </div>
    </>
  )
}
