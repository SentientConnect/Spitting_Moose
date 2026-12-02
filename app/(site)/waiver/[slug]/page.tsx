import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { WaiverForm } from '@/components/forms/waiver-form'
import { PendingNotice } from '@/components/site/notices'
import { getExperience } from '@/lib/data'

export const metadata: Metadata = { title: 'Participant waiver', robots: { index: false } }

export default async function WaiverPage({ params }: { params: Promise<{ slug: string }> }) {
  const exp = await getExperience((await params).slug)
  if (!exp || !exp.waiverRequired) notFound()
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-14">
      <div className="flex flex-col gap-2">
        <p className="eyebrow text-accent">Participant waiver</p>
        <h1 className="text-4xl font-medium text-primary">{exp.title}</h1>
      </div>
      <PendingNotice title="Waiver text pending legal review">
        The language below is a placeholder. The ranch must replace it with attorney-approved Colorado waiver text (including the equine activity statute notice) before accepting real signatures.
      </PendingNotice>
      <div className="flex max-h-72 flex-col gap-3 overflow-y-auto rounded-sm border border-border bg-card p-5 text-sm leading-relaxed" tabIndex={0} aria-label="Waiver text">
        <p>Ranch activities, including those involving horses and livestock, carry inherent risks that cannot be fully eliminated.</p>
        <p>By signing, the participant (or parent/guardian) acknowledges these risks, agrees to follow staff instructions, and confirms the information provided is accurate.</p>
        <p className="font-medium">[Final waiver text to be provided by the ranch&apos;s legal counsel.]</p>
      </div>
      <WaiverForm slug={exp.slug} />
    </section>
  )
}
