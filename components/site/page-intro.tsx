import Image from 'next/image'

export function PageIntro({
  eyebrow,
  title,
  body,
  image,
  imageAlt = '',
}: {
  eyebrow: string
  title: string
  body?: string
  image?: string
  imageAlt?: string
}) {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-primary-foreground">
      {image && (
        <>
          <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="-z-10 object-cover" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-foreground/60" />
        </>
      )}
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 pt-20 pb-14 md:pt-28 md:pb-20">
        <p className="eyebrow text-gold">{eyebrow}</p>
        <h1 className="max-w-3xl text-4xl leading-tight font-medium md:text-6xl">{title}</h1>
        {body && <p className="max-w-2xl text-pretty text-lg leading-relaxed text-primary-foreground/85">{body}</p>}
      </div>
    </section>
  )
}
