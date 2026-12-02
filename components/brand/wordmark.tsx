import Image from 'next/image'
import Link from 'next/link'
import { siteConfig } from '@/lib/site'
import { cn } from '@/lib/utils'

export function Wordmark({
  className,
  inverted = false,
  size = 'sm',
}: {
  className?: string
  inverted?: boolean
  size?: 'sm' | 'lg'
}) {
  return (
    <Link
      href="/"
      className={cn('flex min-h-11 items-center', className)}
      aria-label={`${siteConfig.name} home`}
    >
      <Image
        src={inverted ? '/images/logo-light.png' : '/images/logo.png'}
        alt={`${siteConfig.name} logo`}
        width={1169}
        height={881}
        priority={!inverted}
        className={cn('w-auto', size === 'lg' ? 'h-24' : 'h-12')}
      />
    </Link>
  )
}
