import { useState } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { useDataset, useDatasetRows } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import LayerBadge from '@/components/common/LayerBadge'

export default function DatasetRowsPage() {
  const { id } = useParams({ strict: false })
  const [page, setPage] = useState(1)
  const { data: dataset } = useDataset(id)
  const { data: rowData, isLoading } = useDatasetRows(id, page)

  const rows    = rowData?.results ?? []
  const columns = dataset?.columns ?? []

  if (isLoading) return <PageSpinner />

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to={`/datasets/${id}`} className="text-xs text-muted hover:text-text mb-2 inline-block">
            ← {dataset?.name}
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-heading text-xl text-text">Data Rows</h1>
            <LayerBadge layer={dataset?.layer} />
          </div>
          <p className="text-sm text-muted">{rowData?.count ?? 0} rows</p>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No rows yet" description="Bulk-ingest rows using the API or upload a CSV file." />
      ) : columns.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface2">
              <tr>
                <th className="px-3 py-2.5 text-left text-xs text-muted font-semibold">#</th>
                {columns.map((col) => (
                  <th key={col.key} className="px-3 py-2.5 text-left text-xs text-muted font-semibold whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-surface2 transition-colors">
                  <td className="px-3 py-2.5 text-muted text-xs">{row.row_index}</td>
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 py-2.5 text-text max-w-xs truncate">
                      {String(row.data?.[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface2">
              <tr>
                <th className="px-3 py-2.5 text-left text-xs text-muted font-semibold">#</th>
                <th className="px-3 py-2.5 text-left text-xs text-muted font-semibold">Data (JSON)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-surface2">
                  <td className="px-3 py-2.5 text-muted text-xs">{row.row_index}</td>
                  <td className="px-3 py-2.5 font-mono text-xs text-text max-w-lg truncate">
                    {JSON.stringify(row.data)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={rowData?.count ?? 0} onChange={setPage} />
    </div>
  )
}
