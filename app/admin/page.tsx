import Link from 'next/link'
import { adminSections } from '@/lib/admin-sections'
import { getMeatProducts } from '@/lib/data'
import { available } from '@/lib/format'
import { integrationSummary } from '@/lib/integrations'

export default async function AdminOverview() {
  const products = await getMeatProducts()
  const lowStock = products.filter((p) => available(p) <= 2)
  return (
    <>
      <h1 className="text-4xl font-medium text-primary">Ranch overview</h1>

      <section aria-labelledby="int" className="flex flex-col gap-3">
        <h2 id="int" className="text-2xl font-medium text-primary">Integrations</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {integrationSummary().map((i) => (
            <li key={i.key} className="flex items-center justify-between gap-3 rounded-sm border border-border bg-card px-4 py-3 text-sm">
              <span>{i.label}</span>
              <span className={i.ready ? 'font-medium text-primary' : 'font-medium text-accent'}>{i.ready ? 'Connected' : 'Pending'}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="stock" className="flex flex-col gap-3">
        <h2 id="stock" className="text-2xl font-medium text-primary">Low meat-share stock</h2>
        {lowStock.length ? (
          <ul className="flex flex-col gap-2">
            {lowStock.map((p) => (
              <li key={p.id} className="flex justify-between rounded-sm border border-border bg-card px-4 py-3 text-sm">
                <span>{p.title}</span>
                <span className="font-medium">{available(p)} left</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">All shares have healthy availability.</p>
        )}
      </section>

      <section aria-labelledby="areas" className="flex flex-col gap-3">
        <h2 id="areas" className="text-2xl font-medium text-primary">Manage</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {adminSections.map((s) => (
            <li key={s.slug}>
              <Link href={`/admin/${s.slug}`} className="flex h-full flex-col gap-1 rounded-sm border border-border bg-card p-4 hover:border-primary">
                <span className="font-medium text-primary">{s.title}</span>
                <span className="text-sm text-muted-foreground">{s.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
