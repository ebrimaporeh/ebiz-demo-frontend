import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  FlaskConical, AlertCircle, CheckCircle2,
  BarChart2, Table2, AlertTriangle, ListFilter, Loader2,
} from 'lucide-react'
import { useDatasetAnalysis, useAutoValidate, useValidationJob } from '@/hooks/usePipeline'
import { usePipelineSocket } from '@/hooks/usePipelineSocket'
import { useDataset } from '@/hooks/useDatasets'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import LayerBadge from '@/components/common/LayerBadge'
import { PageSpinner } from '@/components/ui/Spinner'
import QualityScore from '@/components/common/QualityScore'
import { QK, ROUTES } from '@/constants'

import ColumnStatsTable from './components/ColumnStatsTable'
import MissingDataChart from './components/MissingDataChart'
import FindingsList from './components/FindingsList'
import DataPreviewTable from '@/pages/ingest/components/DataPreviewTable'

const TABS = [
  { id: 'preview',  label: 'Data Preview', icon: Table2 },
  { id: 'stats',    label: 'Column Stats',  icon: BarChart2 },
  { id: 'missing',  label: 'Missing Data',  icon: AlertTriangle },
  { id: 'findings', label: 'Findings',      icon: ListFilter },
]

function SeveritySummary({ findings }) {
  const counts = { critical: 0, error: 0, warning: 0, info: 0 }
  findings.forEach((f) => { counts[f.severity] = (counts[f.severity] ?? 0) + 1 })
  const variants = { critical: 'danger', error: 'danger', warning: 'warning', info: 'info' }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {Object.entries(counts).map(([sev, n]) =>
        n > 0 ? (
          <Badge key={sev} variant={variants[sev]} size="xs">
            {n} {sev}
          </Badge>
        ) : null,
      )}
      {Object.values(counts).every((n) => n === 0) && (
        <Badge variant="success" size="xs">No issues</Badge>
      )}
    </div>
  )
}

// ── job status card shown while async validation runs ─────────────────────────

function ValidationJobCard({ runId, datasetId, onDone }) {
  const qc = useQueryClient()
  const { data: job } = useValidationJob(runId)

  const { connect, disconnect } = usePipelineSocket(datasetId, {
    onMessage: () => {
      qc.invalidateQueries({ queryKey: QK.VALIDATION_JOB(runId) })
    },
  })

  useEffect(() => { connect(); return disconnect }, [connect, disconnect])

  useEffect(() => {
    if (job?.status === 'passed' || job?.status === 'failed') {
      onDone(job)
    }
  }, [job?.status])

  const status = job?.status ?? 'pending'
  const isDone = status === 'passed' || status === 'failed'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Validation in Progress</CardTitle>
      </CardHeader>
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          {!isDone ? (
            <Loader2 size={18} className="animate-spin text-accent shrink-0" />
          ) : status === 'passed' ? (
            <CheckCircle2 size={18} className="text-success shrink-0" />
          ) : (
            <AlertCircle size={18} className="text-danger shrink-0" />
          )}
          <div>
            <p className="text-sm font-medium text-text capitalize">{status}</p>
            <p className="text-xs text-muted">
              {status === 'pending'    && 'Queued, waiting for a worker…'}
              {status === 'processing' && 'Analysis running…'}
              {status === 'passed'     && `Quality score: ${Math.round(job.quality_score ?? 0)}/100`}
              {status === 'failed'     && 'Validation completed with failures.'}
            </p>
          </div>
        </div>

        {isDone && (
          <div className="flex items-center gap-3">
            <Link to={ROUTES.PIPELINE_RUN(runId)}>
              <Button size="sm" leftIcon={<FlaskConical size={14} />}>
                View Results
              </Button>
            </Link>
          </div>
        )}
      </div>
    </Card>
  )
}

// ── main page ─────────────────────────────────────────────────────────────────

export default function ValidateDatasetPage() {
  const { id } = useParams({ strict: false })
  const navigate = useNavigate()
  const [tab, setTab]     = useState('preview')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [runId, setRunId] = useState(null)

  const { data: dataset, isLoading: dsLoading }                   = useDataset(id)
  const { data: analysis, isLoading: analysisLoading, isError }   = useDatasetAnalysis(id)
  const autoValidate = useAutoValidate()

  const isLoading = dsLoading || analysisLoading

  async function handleSubmit() {
    setError('')
    try {
      const res = await autoValidate.mutateAsync({ datasetId: id, data: { notes } })
      setRunId(res.run_id)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Auto-validation failed.')
    }
  }

  if (isLoading) return <PageSpinner />

  if (isError || !analysis) {
    return (
      <div className="p-8 max-w-screen-xl">
        <div className="flex items-center gap-2 text-danger text-sm">
          <AlertCircle size={16} />
          <span>Failed to load dataset analysis. The dataset may have no data or an unsupported format.</span>
        </div>
      </div>
    )
  }

  const previewColumns = analysis.columns.map((col) => ({
    key: col.key, label: col.label, data_type: col.data_type, required: col.required,
  }))
  const numericCols = analysis.columns.filter((c) =>
    ['number', 'percentage', 'currency'].includes(c.data_type),
  )

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <Link to="/pipeline/runs" className="text-xs text-muted hover:text-text inline-block">
        ← Validation Runs
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl text-text">{dataset?.name ?? analysis.dataset_name}</h1>
          <p className="text-sm text-muted mt-0.5">{dataset?.source_org}</p>
        </div>
        <LayerBadge layer={analysis.layer} />
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Rows',       value: analysis.row_count.toLocaleString() },
          { label: 'Columns',    value: analysis.column_count },
          { label: 'Findings',   value: analysis.findings.length },
          { label: 'Est. Score', value: <QualityScore score={analysis.suggested_quality_score} size="sm" /> },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg border border-border bg-surface px-4 py-3">
            <p className="text-xs text-muted">{label}</p>
            <div className="text-xl font-bold text-text mt-0.5">{value}</div>
          </div>
        ))}
      </div>

      {!analysis.has_data && (
        <div className="flex items-start gap-2 rounded-lg bg-warning/10 border border-warning/30 px-4 py-3 text-warning text-sm">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>This dataset has no row data — only the schema can be validated.</span>
        </div>
      )}

      {/* Tabbed analysis panel */}
      <Card>
        <div className="flex gap-1 p-1 bg-surface2 rounded-lg w-fit mb-5">
          {TABS.map(({ id: tabId, label, icon: Icon }) => (
            <button
              key={tabId}
              type="button"
              onClick={() => setTab(tabId)}
              className={[
                'flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-colors',
                tab === tabId ? 'bg-surface text-accent shadow-sm' : 'text-muted hover:text-text',
              ].join(' ')}
            >
              <Icon size={13} />
              {label}
              {tabId === 'findings' && analysis.findings.length > 0 && (
                <span className="ml-1 rounded-full bg-danger/20 text-danger px-1.5 py-0.5 text-[10px] font-bold">
                  {analysis.findings.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'preview' && (
          <div className="space-y-3">
            <p className="text-xs text-muted">First {Math.min(analysis.sample_rows.length, 20)} rows of data.</p>
            <DataPreviewTable
              columns={previewColumns}
              rows={analysis.sample_rows.map((r, i) => ({ _id: String(i), ...r }))}
            />
          </div>
        )}
        {tab === 'stats' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">Per-column statistics from all {analysis.row_count} rows.</p>
              {numericCols.length === 0 && (
                <p className="text-xs text-muted italic">No numeric columns.</p>
              )}
            </div>
            <ColumnStatsTable columns={analysis.columns} />
          </div>
        )}
        {tab === 'missing' && (
          <div>
            {analysis.columns.every((c) => c.missing_pct === 0) ? (
              <div className="flex items-center gap-2 text-success text-sm py-2">
                <CheckCircle2 size={15} />
                <span>No missing values across all columns.</span>
              </div>
            ) : (
              <MissingDataChart columns={analysis.columns} height={260} />
            )}
          </div>
        )}
        {tab === 'findings' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted">Auto-generated from column statistics.</p>
              <SeveritySummary findings={analysis.findings} />
            </div>
            <FindingsList findings={analysis.findings} emptyMessage="No issues detected — dataset looks clean." />
          </div>
        )}
      </Card>

      {/* Async job card — shown after submit */}
      {runId && (
        <ValidationJobCard
          runId={runId}
          datasetId={id}
          onDone={(job) => navigate({ to: ROUTES.PIPELINE_RUN(job.id) })}
        />
      )}

      {/* Submit panel — hidden once job is running */}
      {!runId && (
        <Card>
          <CardHeader>
            <CardTitle>Run Auto-Validation</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted">
              Queues a background validation job. The quality score and findings will be recorded
              once the job completes.
            </p>
            <SeveritySummary findings={analysis.findings} />
            <div>
              <label className="text-xs font-medium text-muted uppercase tracking-wide block mb-1">
                Validator notes (optional)
              </label>
              <textarea
                className="w-full h-20 rounded-md border border-border bg-surface text-text text-sm px-3 py-2 placeholder:text-muted resize-none focus:outline-none focus:border-border2"
                placeholder="Add any context or observations…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            {error && (
              <div className="flex items-center gap-2 text-xs text-danger bg-danger/10 rounded-md px-3 py-2">
                <AlertCircle size={13} />
                {error}
              </div>
            )}
            <div className="flex items-center gap-3">
              <Button
                onClick={handleSubmit}
                loading={autoValidate.isPending}
                leftIcon={!autoValidate.isPending ? <FlaskConical size={15} /> : undefined}
              >
                {autoValidate.isPending ? 'Queuing…' : 'Submit Auto-Validation'}
              </Button>
              <Button variant="ghost" onClick={() => navigate({ to: ROUTES.PIPELINE_RUNS })}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
