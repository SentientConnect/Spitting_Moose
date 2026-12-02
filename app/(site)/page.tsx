import { Hero } from '@/components/home/hero'
import { TeepeeFeature } from '@/components/teepee/teepee-feature'
import {
  EventsSection,
  FeaturedExperiences,
  GallerySection,
  LandSection,
  MeatShareHighlight,
  NewsletterSection,
  TestimonialsSection,
  Welcome,
} from '@/components/home/sections'
import { getEvents, getExperiences, getGallery, getMeatProducts, getSiteContent, getTestimonials } from '@/lib/data'
import { siteConfig } from '@/lib/site'

export default async function HomePage() {
  const [content, experiences, products, events, gallery, testimonials] = await Promise.all([
    getSiteContent(),
    getExperiences(),
    getMeatProducts(),
    getEvents(),
    getGallery(),
    getTestimonials(),
  ])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'Farm'],
    name: siteConfig.name,
    url: siteConfig.url,
    image: `${siteConfig.url}/images/hero-ranch.png`,
    description: siteConfig.description,
    address: { '@type': 'PostalAddress', addressRegion: 'CO', addressCountry: 'US' },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero content={content} />
      <Welcome content={content} />
      <FeaturedExperiences experiences={experiences} />
      <TeepeeFeature />
      <MeatShareHighlight products={products} />
      <LandSection content={content} />
      <EventsSection events={events} />
      <GallerySection images={gallery} />
      <TestimonialsSection testimonials={testimonials} />
      <NewsletterSection content={content} />
    </>
  )
}
