export const SITE_DOMAIN = 'spitnoswallow.sentientconnect.io'

export const siteConfig = {
  name: 'Spitting Moose Ranch',
  /** Temporary text wordmark. Replace with the official logo in components/brand/wordmark.tsx. */
  wordmark: { primary: 'Spitting Moose', secondary: 'Ranch · Colorado' },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? `https://${SITE_DOMAIN}`,
  domain: SITE_DOMAIN,
  description:
    'Authentic Colorado ranch experiences and responsibly raised meat shares, direct from Spitting Moose Ranch.',
  location: {
    region: 'Colorado',
    country: 'US',
    /** Pending owner confirmation — exact address is shared after booking. */
    addressConfirmed: false,
  },
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? null,
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? null,
  },
  attribution: { label: 'Powered by Sentient Connect®', href: 'https://sentientconnect.io' },
} as const

export const mainNav = [
  { href: '/experiences', label: 'Experiences' },
  { href: '/meat-shares', label: 'Meat Shares' },
  { href: '/#land', label: 'Our Land' },
  { href: '/#events', label: 'Events' },
  { href: '/contact', label: 'Contact' },
] as const

export function absoluteUrl(path = '/') {
  return new URL(path, siteConfig.url).toString()
}
