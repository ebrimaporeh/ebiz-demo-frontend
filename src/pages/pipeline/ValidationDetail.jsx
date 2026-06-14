import { useParams, Link } from '@tanstack/react-router'
import { useValidationRun } from '@/hooks/usePipeline'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { PageSpinner } from '@/components/ui/Spinner'
import QualityScore, { QualityBar } from '@/components/common/QualityScore'
import { formatDateTime } from '@/utils/format'

const SEVERITY_VARIANT = {
  info: 'info', warning: 'warning', error: 'danger', critical: 'danger',
}

export default function ValidationDetailPage() {
  const { id } = useParams({ strict: false })
  const { data: run, isLoading } = useValidationRun(id)

  if (isLoading) return <PageSpinner />
  if (!run) return null

  const statusVariant = { passed: 'success', failed: 'danger', pending: 'warning' }[run.status] ?? 'default'
  const findings = run.structured_findings ?? []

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
            </CardHeader>
            {findings.length === 0 ? (
              <p className="text-sm text-success py-2">No findings — dataset passed validation.</p>
            ) : (
              <div className="space-y-2">
                {findings.map((f) => (
                  <div key={f.id} className="p-3 bg-surface2 rounded-md border border-border">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={SEVERITY_VARIANT[f.severity] ?? 'default'} size="xs">
                        {f.severity}
                      </Badge>
                      <code className="text-xs text-muted font-mono">{f.rule_code}</code>
                      <span className="text-xs text-muted ml-auto">{f.affected_count} rows</span>
                    </div>
                    <p className="text-sm text-text">{f.description}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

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
                ['Status', <Badge variant={statusVariant} size="xs">{run.status}</Badge>],
                ['Type', run.validation_type],
                ['Run by', run.run_by_name],
                ['Date', formatDateTime(run.run_at)],
                ['Findings', findings.length],
                ['Critical', findings.filter((f) => f.severity === 'critical').length],
                ['Errors', findings.filter((f) => f.severity === 'error').length],
                ['Warnings', findings.filter((f) => f.severity === 'warning').length],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-text font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>
    </div>
  )
}
