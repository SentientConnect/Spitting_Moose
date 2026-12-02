import { notFound } from 'next/navigation'
import { AdminTable } from '@/components/admin/admin-table'
import { getAdminSection } from '@/lib/admin-sections'
import { requireAdmin } from '@/lib/auth'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const section = getAdminSection((await params).section)
  if (!section) notFound()
  const access = await requireAdmin()

  let rows: Record<string, string>[] = []
  let loadError = false
  if (access.mode === 'live') {
    const supabase = (await createSupabaseServerClient())!
    const { data, error } = await supabase
      .from(section.table)
      .select(section.select)
      .order(section.order, { ascending: section.order === 'title' || section.order === 'question' })
      .limit(200)
    loadError = Boolean(error)
    rows = ((data ?? []) as unknown as Record<string, unknown>[]).map((r) => section.format?.(r) ?? (r as Record<string, string>))
  } else if (section.demoRows) {
    rows = await section.demoRows()
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-4xl font-medium text-primary">{section.title}</h1>
        <p className="text-muted-foreground">{section.description}</p>
      </div>
      {loadError && <p role="alert" className="text-sm text-destructive">Could not load records. Check the database migration has been applied.</p>}
      <AdminTable
        columns={section.columns}
        rows={rows}
        empty={access.mode === 'demo' ? 'Live records appear here once Supabase is connected.' : 'No records yet.'}
      />
    </>
  )
}
