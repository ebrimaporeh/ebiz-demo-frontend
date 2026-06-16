import { Link } from '@tanstack/react-router'
import { useParams } from '@tanstack/react-router'
import { FlaskConical } from 'lucide-react'
import { useValidationRun } from '@/hooks/usePipeline'
import { useDatasetAnalysis } from '@/hooks/usePipeline'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import LayerBadge from '@/components/common/LayerBadge'
import { PageSpinner } from '@/components/ui/Spinner'
import QualityScore, { QualityBar } from '@/components/common/QualityScore'
import { formatDateTime } from '@/utils/format'
import { ROUTES } from '@/constants'

import FindingsList from './components/FindingsList'
import ColumnStatsTable from './components/ColumnStatsTable'
import MissingDataChart from './components/MissingDataChart'

export default function ValidationDetailPage() {
  const { id } = useParams({ strict: false })
  const { data: run, isLoading } = useValidationRun(id)

  // Load analysis for the associated dataset (best-effort — may be empty if no data)
  const datasetId = run?.dataset
  const { data: analysis } = useDatasetAnalysis(datasetId)

  if (isLoading) return <PageSpinner />
  if (!run) return null

  const statusVariant = { passed: 'success', failed: 'danger', pending: 'warning' }[run.status] ?? 'default'
  const findings      = run.structured_findings ?? []

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <Link to="/pipeline/runs" className="text-xs text-muted hover:text-text mb-2 inline-block">← Validation Runs</Link>

      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl text-text">{run.dataset_name}</h1>
          <p className="text-sm text-muted mt-0.5">
            {run.validation_type} validation · {run.run_by_name} · {formatDateTime(run.run_at)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <LayerBadge layer={run.dataset_layer} />
          <QualityScore score={run.quality_score} size="lg" />
          <Badge variant={statusVariant} size="sm">{run.status}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          {/* Findings */}
          <Card>
            <CardHeader>
              <CardTitle>Findings ({findings.length})</CardTitle>
              {run.dataset_layer === 'bronze' && (
                <Link to={ROUTES.PIPELINE_VALIDATE(run.dataset)}>
                  <Button size="xs" variant="secondary" leftIcon={<FlaskConical size={12} />}>
                    Re-analyze
                  </Button>
                </Link>
              )}
            </CardHeader>
            <FindingsList
              findings={findings}
              emptyMessage="No findings — dataset passed validation cleanly."
            />
          </Card>

          {/* Column stats (from live analysis, if available) */}
          {analysis?.has_data && analysis.columns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Column Statistics</CardTitle>
                <span className="text-xs text-muted">Live — current data</span>
              </CardHeader>
              <ColumnStatsTable columns={analysis.columns} />
            </Card>
          )}

          {/* Missing data chart */}
          {analysis?.has_data && analysis.columns.some((c) => c.missing_pct > 0) && (
            <Card>
              <CardHeader><CardTitle>Missing Data</CardTitle></CardHeader>
              <MissingDataChart columns={analysis.columns} height={200} />
            </Card>
          )}

          {/* Notes */}
          {run.notes && (
            <Card>
              <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
              <p className="text-sm text-text">{run.notes}</p>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Quality Score</CardTitle></CardHeader>
            <div className="flex flex-col items-center gap-3">
              <QualityScore score={run.quality_score} size="lg" />
              <QualityBar score={run.quality_score} />
            </div>
          </Card>

          <Card>
            <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
            <dl className="space-y-2 text-xs">
              {[
                ['Status',   <Badge variant={statusVariant} size="xs">{run.status}</Badge>],
                ['Layer',    <LayerBadge layer={run.dataset_layer} size="xs" />],
                ['Type',     run.validation_type],
                ['Run by',   run.run_by_name],
                ['Date',     formatDateTime(run.run_at)],
                ['Findings', findings.length],
                ['Critical', findings.filter((f) => f.severity === 'critical').length],
                ['Errors',   findings.filter((f) => f.severity === 'error').length],
                ['Warnings', findings.filter((f) => f.severity === 'warning').length],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-text font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {analysis?.has_data && (
            <Card>
              <CardHeader><CardTitle>Dataset</CardTitle></CardHeader>
              <dl className="space-y-2 text-xs">
                {[
                  ['Rows',    analysis.row_count.toLocaleString()],
                  ['Columns', analysis.column_count],
                  ['Est. Score', `${analysis.suggested_quality_score}/100`],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-text font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
