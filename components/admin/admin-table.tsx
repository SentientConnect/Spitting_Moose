import type { AdminColumn } from '@/lib/admin-sections'

export function AdminTable({ columns, rows, empty }: { columns: AdminColumn[]; rows: Record<string, string>[]; empty: string }) {
  if (!rows.length) {
    return <p className="rounded-sm border border-dashed border-border p-6 text-sm text-muted-foreground">{empty}</p>
  }
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((r, i) => (
          <li key={i} className="flex flex-col gap-1 rounded-sm border border-border bg-card p-4 text-sm">
            {columns.map((c, ci) => (
              <div key={c.key} className="flex justify-between gap-4">
                <span className="text-muted-foreground">{c.label}</span>
                <span className={ci === 0 ? 'min-w-0 break-words text-right font-medium' : 'min-w-0 break-words text-right'}>{r[c.key]}</span>
              </div>
            ))}
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-sm border border-border md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-4 py-3 font-medium">{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {rows.map((r, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3 align-top capitalize first:normal-case">{r[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
