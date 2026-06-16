import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { FlaskConical } from 'lucide-react'
import { useValidationRuns } from '@/hooks/usePipeline'
import { usePipelineQueue } from '@/hooks/usePipeline'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Select from '@/components/ui/Select'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import { PERMS, VALIDATION_STATUSES, ROUTES } from '@/constants'
import { formatDateTime, formatRelative } from '@/utils/format'
import { QualityBar } from '@/components/common/QualityScore'

const TYPE_LABELS = {
  time_series: 'Time Series', cross_sectional: 'Cross-Sectional',
  panel: 'Panel', administrative: 'Administrative',
  survey: 'Survey', geospatial: 'Geospatial',
}

export default function ValidationRunsPage() {
  const { hasPermission } = useAuth()
  const navigate          = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useValidationRuns({
    page,
    ...(statusFilter && { status: statusFilter }),
  })
  const { data: queue } = usePipelineQueue()

  const runs          = data?.results ?? []
  const bronzeBacklog = queue?.bronze_awaiting_validation ?? []

  const statusVariants = { passed: 'success', failed: 'danger', pending: 'warning' }

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/pipeline" className="text-xs text-muted hover:text-text mb-2 inline-block">← Pipeline</Link>
          <h1 className="font-heading text-2xl text-text">Validation Runs</h1>
          <p className="text-sm text-muted">{data?.count ?? 0} total</p>
        </div>
      </div>

      {/* Bronze backlog — compact version */}
      {hasPermission(PERMS.VALIDATE_SILVER) && bronzeBacklog.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FlaskConical size={14} className="text-warning" />
              <CardTitle>Awaiting Validation</CardTitle>
              <Badge variant="warning" size="xs">{bronzeBacklog.length}</Badge>
            </div>
          </CardHeader>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {bronzeBacklog.slice(0, 6).map((d) => (
              <Link
                key={d.id}
                to={ROUTES.PIPELINE_VALIDATE(d.id)}
                className="flex items-center justify-between p-3 rounded-md bg-surface2 border border-border hover:border-accent/40 transition-colors group"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-text truncate group-hover:text-accent transition-colors">
                    {d.name}
                  </p>
                  <p className="text-[10px] text-muted mt-0.5">
                    {TYPE_LABELS[d.data_type] ?? d.data_type} · {formatRelative(d.submitted_at)}
                  </p>
                </div>
                <FlaskConical size={12} className="text-muted group-hover:text-accent ml-2 shrink-0" />
              </Link>
            ))}
          </div>
          {bronzeBacklog.length > 6 && (
            <p className="text-xs text-muted mt-2">
              + {bronzeBacklog.length - 6} more — see <Link to={ROUTES.PIPELINE} className="text-accent hover:underline">Pipeline Overview</Link>
            </p>
          )}
        </Card>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Select
          options={VALIDATION_STATUSES}
          placeholder="All statuses"
          value={statusFilter}
          onChange={(opt) => { setStatusFilter(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-44"
        />
      </div>

      {/* Runs table */}
      {isLoading ? (
        <PageSpinner />
      ) : runs.length === 0 ? (
        <EmptyState title="No validation runs" />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Dataset</Th>
                <Th>Type</Th>
                <Th>Status</Th>
                <Th>Quality</Th>
                <Th>Run by</Th>
                <Th>Date</Th>
              </tr>
            </Thead>
            <Tbody>
              {runs.map((r) => (
                <Tr key={r.id} onClick={() => navigate({ to: `/pipeline/runs/${r.id}` })}>
                  <Td><span className="font-medium text-text">{r.dataset_name}</span></Td>
                  <Td><Badge variant="info" size="xs">{r.validation_type}</Badge></Td>
                  <Td><Badge variant={statusVariants[r.status] ?? 'default'} size="xs">{r.status}</Badge></Td>
                  <Td className="w-32"><QualityBar score={r.quality_score} /></Td>
                  <Td><span className="text-muted">{r.run_by_name}</span></Td>
                  <Td><span className="text-muted text-xs">{formatDateTime(r.run_at)}</span></Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={page} total={data?.count ?? 0} onChange={setPage} />
        </>
      )}
    </div>
  )
}
