import { useState, useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate, useSearch, Link } from '@tanstack/react-router'
import {
  ArrowUpCircle, ArrowDownCircle, Archive, Edit, Upload,
  Trash2, FileText, Download, Globe, Loader2, AlertCircle,
} from 'lucide-react'
import {
  useDataset, usePromoteDataset, useArchiveDataset, useDatasetFiles,
  useUploadDatasetFile, useDeleteDatasetFile, useSubmitIngestion,
  useIngestionJob, useDatasetRows, useUpdateDataset,
} from '@/hooks/useDatasets'
import { useDatasetSocket } from '@/hooks/useDatasetSocket'
import { useCreateDemotion } from '@/hooks/usePipeline'
import { useEntityHistory } from '@/hooks/useAudit'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Sheet from '@/components/ui/Sheet'
import Modal from '@/components/ui/Modal'
import LayerBadge from '@/components/common/LayerBadge'
import PipelineStatusBar from '@/components/common/PipelineStatusBar'
import QualityScore, { QualityBar } from '@/components/common/QualityScore'
import AuditFeed from '@/components/common/AuditFeed'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { PERMS, DATA_TYPES, FREQUENCIES, FILE_KINDS, ACCESS_TIERS, QK } from '@/constants'
import { formatDate, formatDateTime, formatFileSize } from '@/utils/format'
import DatasetEditForm from './DatasetEdit'
import { SelectSearch } from '@/components/ui/Select'

// ── skeletons ─────────────────────────────────────────────────────────────────

function Sk({ className }) {
  return <div className={`animate-pulse rounded bg-border ${className}`} />
}

function HeaderSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <Sk className="h-3 w-16" />
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex gap-2">
            <Sk className="h-5 w-14" />
            <Sk className="h-5 w-16" />
          </div>
          <Sk className="h-7 w-72" />
          <Sk className="h-4 w-44" />
        </div>
        <div className="flex gap-2">
          <Sk className="h-8 w-20" />
          <Sk className="h-8 w-16" />
        </div>
      </div>
      <Sk className="h-8 w-full" />
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-6 animate-pulse">
      <div className="col-span-2 space-y-4">
        <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
          <Sk className="h-4 w-20" />
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="space-y-1">
                <Sk className="h-2.5 w-16" />
                <Sk className="h-3.5 w-32" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <Sk className="h-4 w-24" />
          <Sk className="h-3 w-full" />
          <Sk className="h-3 w-5/6" />
          <Sk className="h-3 w-4/6" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <Sk className="h-4 w-24" />
          <Sk className="mx-auto h-20 w-20 rounded-full" />
          <Sk className="h-2 w-full" />
        </div>
        <div className="rounded-xl border border-border bg-surface p-5 space-y-3">
          <Sk className="h-4 w-20" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="space-y-1">
              <Sk className="h-2 w-12" />
              <Sk className="h-3 w-24" />
              <Sk className="h-2.5 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SchemaSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 animate-pulse space-y-3">
      <Sk className="h-4 w-36" />
      <div className="space-y-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex gap-4 py-2 border-b border-border/50">
            <Sk className="h-3 w-24" />
            <Sk className="h-3 w-32" />
            <Sk className="h-5 w-16 rounded-full" />
            <Sk className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function RowsSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="flex justify-between">
        <Sk className="h-4 w-20" />
        <Sk className="h-8 w-28" />
      </div>
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="bg-surface2 border-b border-border px-3 py-2.5 flex gap-6">
          {Array.from({ length: 5 }, (_, i) => <Sk key={i} className="h-3 w-20" />)}
        </div>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex gap-6 px-3 py-2.5 border-b border-border/50">
            <Sk className="h-3 w-6" />
            {Array.from({ length: 4 }, (_, j) => <Sk key={j} className="h-3 w-20" />)}
          </div>
        ))}
      </div>
    </div>
  )
}

function FilesSkeleton() {
  return (
    <div className="space-y-2 animate-pulse">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 p-3 rounded-md bg-surface2 border border-border">
          <Sk className="h-4 w-4 shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Sk className="h-3 w-48" />
            <Sk className="h-2.5 w-32" />
          </div>
          <Sk className="h-6 w-20" />
        </div>
      ))}
    </div>
  )
}

function HistorySkeleton() {
  return (
    <div className="animate-pulse space-y-5 p-5">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex gap-3">
          <Sk className="mt-0.5 h-6 w-6 shrink-0 rounded-full" />
          <div className="flex-1 space-y-1.5">
            <Sk className="h-3 w-56" />
            <Sk className="h-2.5 w-32" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── sub-components ────────────────────────────────────────────────────────────

function RowPreviewTable({ rows, columns, isLoading, total }) {
  if (isLoading) return <RowsSkeleton />
  if (rows.length === 0) return <p className="text-sm text-muted py-4">No rows ingested yet.</p>

  const cols = columns.length > 0 ? columns : null

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-surface2">
            <tr>
              <th className="px-3 py-2.5 text-left text-xs text-muted font-semibold">#</th>
              {cols
                ? cols.map((col) => (
                    <th key={col.key} className="px-3 py-2.5 text-left text-xs text-muted font-semibold whitespace-nowrap">
                      {col.label}
                    </th>
                  ))
                : <th className="px-3 py-2.5 text-left text-xs text-muted font-semibold">Data</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-surface2 transition-colors">
                <td className="px-3 py-2.5 text-muted text-xs">{row.row_index}</td>
                {cols
                  ? cols.map((col) => (
                      <td key={col.key} className="px-3 py-2.5 text-text max-w-xs truncate">
                        {String(row.data?.[col.key] ?? '—')}
                      </td>
                    ))
                  : (
                      <td className="px-3 py-2.5 font-mono text-xs text-text max-w-lg truncate">
                        {JSON.stringify(row.data)}
                      </td>
                    )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > 20 && (
        <p className="text-xs text-muted text-right">
          Showing 20 of {total} rows — click <strong>View all rows</strong> for the full table.
        </p>
      )}
    </div>
  )
}

function IngestionStatusCard({ job, onRetry }) {
  const isProcessing = job.status === 'pending' || job.status === 'processing'
  const isDone       = job.status === 'completed'
  const isFailed     = job.status === 'failed'
  const r            = job.result

  return (
    <div className={`rounded-xl border p-5 space-y-3 ${
      isProcessing ? 'border-accent/30 bg-accent/5' :
      isDone       ? 'border-success/30 bg-success/5' :
                     'border-danger/30 bg-danger/5'
    }`}>
      <div className="flex items-center gap-2">
        {isProcessing && (
          <span className="animate-spin inline-block w-4 h-4 border-2 border-accent border-t-transparent rounded-full" />
        )}
        {isDone   && <span className="text-success text-base">&#10003;</span>}
        {isFailed && <span className="text-danger text-base">&#10005;</span>}
        <span className="text-sm font-semibold text-text">
          {isProcessing ? 'Processing your file…' : isDone ? 'Ingestion complete' : 'Ingestion failed'}
        </span>
      </div>
      {r && (
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-surface rounded-lg">
            <div className="text-lg font-bold text-text">{r.columns_created ?? 0}</div>
            <div className="text-xs text-muted">Columns</div>
          </div>
          <div className="text-center p-3 bg-surface rounded-lg">
            <div className="text-lg font-bold text-text">{r.rows_created ?? 0}</div>
            <div className="text-xs text-muted">Rows</div>
          </div>
          <div className={`text-center p-3 rounded-lg ${r.file_uploaded ? 'bg-success/10' : 'bg-warning/10'}`}>
            <div className={`text-lg font-bold ${r.file_uploaded ? 'text-success' : 'text-warning'}`}>
              {r.file_uploaded ? '✓' : '–'}
            </div>
            <div className="text-xs text-muted">File stored</div>
          </div>
        </div>
      )}
      {(r?.errors?.length > 0 || (!r && job.error)) && (
        <div className="text-xs text-danger bg-danger/10 rounded p-2 space-y-1">
          {r?.errors
            ? r.errors.map((e, i) => <div key={i}>{e}</div>)
            : <div>{job.error}</div>}
        </div>
      )}
      {isFailed && (
        <button
          onClick={onRetry}
          className="text-xs px-3 py-1.5 rounded-md bg-accent text-white hover:bg-accent/90 transition-colors"
        >
          Retry ingestion
        </button>
      )}
    </div>
  )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function DatasetDetailPage() {
  const { id }          = useParams({ strict: false })
  const { pending_job } = useSearch({ strict: false })
  const { user, hasPermission } = useAuth()
  const navigate        = useNavigate()
  const qc              = useQueryClient()

  // ── data fetches — all independent, no shared gating ──────────────────────
  const { data: dataset,  isLoading: dsLoading }    = useDataset(id)
  const { data: files,    isLoading: filesLoading }  = useDatasetFiles(id)
  const { data: history,  isLoading: historyLoading } = useEntityHistory('Dataset', id)
  const { data: rowPreviewData, isLoading: rowsLoading } = useDatasetRows(id, 1, 20)

  const promote         = usePromoteDataset()
  const archive         = useArchiveDataset()
  const demote          = useCreateDemotion()
  const uploadFile      = useUploadDatasetFile()
  const deleteFile      = useDeleteDatasetFile()
  const submitIngestion = useSubmitIngestion()
  const tierMutation    = useUpdateDataset()
  const publishMutation = useUpdateDataset()

  // ── local state ────────────────────────────────────────────────────────────
  const [tab, setTab]                       = useState(pending_job ? 'files' : 'overview')
  const [editOpen, setEditOpen]             = useState(false)
  const [promoteOpen, setPromoteOpen]       = useState(false)
  const [promoteNotes, setPromoteNotes]     = useState('')
  const [demoteOpen, setDemoteOpen]         = useState(false)
  const [demoteNotes, setDemoteNotes]       = useState('')
  const [demoteError, setDemoteError]       = useState('')
  const [ingestionJob, setIngestionJob]     = useState(
    pending_job ? { job_id: pending_job, status: 'processing', result: null, error: null } : null
  )
  const [catalogTiers,      setCatalogTiers]      = useState([])
  const [catalogPublished,  setCatalogPublished]  = useState(false)

  useEffect(() => {
    if (!dataset) return
    setCatalogTiers(Array.isArray(dataset.access_tier) ? dataset.access_tier : (dataset.access_tier ? [dataset.access_tier] : []))
    setCatalogPublished(dataset.is_published ?? false)
  }, [dataset?.id])

  // ── ingestion polling + WS ─────────────────────────────────────────────────
  const { data: polledJob } = useIngestionJob(id, ingestionJob?.job_id)

  const { connect: wsConnect, disconnect: wsDisconnect } = useDatasetSocket(id, {
    onMessage: (msg) => {
      if (msg.event === 'ingestion.completed' || msg.event === 'ingestion.failed') {
        setIngestionJob((prev) => ({
          ...prev,
          status: msg.event === 'ingestion.completed' ? 'completed' : 'failed',
          result: msg,
          error:  msg.error || null,
        }))
        wsDisconnect()
      }
    },
  })

  useEffect(() => {
    if (!polledJob) return
    const done = polledJob.status === 'completed' || polledJob.status === 'failed'
    if (!done) return
    setIngestionJob((prev) => {
      if (!prev || prev.status === 'completed' || prev.status === 'failed') return prev
      return { ...prev, status: polledJob.status, result: polledJob.result, error: polledJob.error_detail || null }
    })
    wsDisconnect()
  }, [polledJob, wsDisconnect])

  useEffect(() => {
    if (ingestionJob?.status === 'pending' || ingestionJob?.status === 'processing') {
      wsConnect()
    } else {
      wsDisconnect()
    }
  }, [ingestionJob?.status, wsConnect, wsDisconnect])

  useEffect(() => {
    if (ingestionJob?.status !== 'completed' && ingestionJob?.status !== 'failed') return
    qc.invalidateQueries({ queryKey: QK.DATASET(id) })
    qc.invalidateQueries({ queryKey: QK.DATASET_FILES(id) })
    qc.invalidateQueries({ queryKey: QK.DATASET_COLS(id) })
  }, [ingestionJob?.status, id, qc])

  useEffect(() => {
    const jobId = ingestionJob?.job_id
    if (!jobId) return
    navigate({ search: (prev) => ({ ...prev, pending_job: jobId }), replace: true })
  }, [ingestionJob?.job_id, navigate])

  // ── derived permissions (safe before dataset loads) ───────────────────────
  const canEdit    = dataset && (user?.role === 'admin' || dataset.submitted_by === user?.id)
  const canPromote = dataset &&
    ((dataset.layer === 'bronze' && hasPermission(PERMS.VALIDATE_SILVER)) ||
     (dataset.layer === 'silver' && hasPermission(PERMS.PROMOTE_GOLD)))
  const canDemote  = dataset &&
    hasPermission(PERMS.PROMOTE_GOLD) &&
    (dataset.layer === 'silver' || dataset.layer === 'gold') &&
    !dataset.is_archived
  const canArchive = hasPermission(PERMS.MANAGE_ACCESS) || user?.role === 'admin'
  const canUpload  = hasPermission(PERMS.INGEST_BRONZE)

  const dataTypeLbl = DATA_TYPES.find((t) => t.value === dataset?.data_type)?.label ?? dataset?.data_type

  // ── handlers ───────────────────────────────────────────────────────────────
  async function handlePromote() {
    await promote.mutateAsync({ id, notes: promoteNotes })
    setPromoteOpen(false)
    setPromoteNotes('')
  }

  async function handleDemote() {
    setDemoteError('')
    try {
      await demote.mutateAsync({ dataset_id: id, notes: demoteNotes })
      setDemoteOpen(false)
      setDemoteNotes('')
    } catch (err) {
      setDemoteError(err?.response?.data?.detail || 'Failed to submit demotion request.')
    }
  }

  async function handleFileUpload(e, kind = 'attachment') {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    fd.append('kind', kind)
    await uploadFile.mutateAsync({ datasetId: id, formData: fd })
  }

  async function handleSubmitIngestion(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setIngestionJob({ job_id: null, status: 'processing', result: null, error: null })
    const fd = new FormData()
    fd.append('file', file)
    fd.append('kind', 'raw')
    try {
      const { job_id } = await submitIngestion.mutateAsync({ datasetId: id, formData: fd })
      setIngestionJob({ job_id, status: 'pending', result: null, error: null })
    } catch (err) {
      const detail = err?.response?.data
      const msg =
        typeof detail === 'object' && detail !== null
          ? Object.entries(detail).map(([k, v]) => `${k}: ${Array.isArray(v) ? v[0] : v}`).join('; ')
          : (err.message ?? 'Failed to submit file.')
      setIngestionJob({ job_id: null, status: 'failed', result: { errors: [msg] }, error: msg })
    }
  }

  function handleCatalogTierChange(opts) {
    const tiers = opts ? opts.map((o) => o.value) : []
    setCatalogTiers(tiers)
    tierMutation.mutate({ id, data: { access_tier: tiers } })
  }

  function handlePublishToggle() {
    if (publishMutation.isPending) return
    const next = !catalogPublished
    setCatalogPublished(next)
    publishMutation.mutate({ id, data: { is_published: next } })
  }

  const canEditCatalog = hasPermission(PERMS.PROMOTE_GOLD) && dataset?.layer === 'gold'

  const fileList = files?.results ?? files ?? []

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <div className="p-8 max-w-screen-xl space-y-6">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <Link to="/datasets" className="text-xs text-muted hover:text-text inline-block">
        ← Datasets
      </Link>

      {dsLoading ? (
        <HeaderSkeleton />
      ) : (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <LayerBadge layer={dataset.layer} />
                {dataset.is_archived && <Badge variant="warning" size="xs">Archived</Badge>}
              </div>
              <h1 className="font-heading text-2xl text-text">{dataset.name}</h1>
              <p className="text-sm text-muted mt-0.5">{dataTypeLbl} · {dataset.source_org}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canPromote && !dataset.is_archived && (
                <Button size="sm" leftIcon={<ArrowUpCircle size={14} />} onClick={() => setPromoteOpen(true)}>
                  Promote
                </Button>
              )}
              {canDemote && (
                <Button variant="secondary" size="sm" leftIcon={<ArrowDownCircle size={14} />} onClick={() => setDemoteOpen(true)}>
                  Demote
                </Button>
              )}
              {canEdit && (
                <Button variant="secondary" size="sm" leftIcon={<Edit size={14} />} onClick={() => setEditOpen(true)}>
                  Edit
                </Button>
              )}
              {canArchive && !dataset.is_archived && (
                <Button variant="danger" size="sm" leftIcon={<Archive size={14} />} loading={archive.isPending} onClick={() => archive.mutate(id)}>
                  Archive
                </Button>
              )}
            </div>
          </div>

          <PipelineStatusBar currentLayer={dataset.layer} />
        </div>
      )}

      {/* ── Tabs ───────────────────────────────────────────────────────────── */}
      <Tabs value={tab} onChange={setTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="schema" count={dsLoading ? undefined : dataset?.columns?.length}>Schema</Tab>
          <Tab value="rows"   count={dsLoading ? undefined : dataset?.row_count}>Rows</Tab>
          <Tab value="files"  count={filesLoading ? undefined : fileList.length}>Files</Tab>
          <Tab value="audit">History</Tab>
        </TabList>
      </Tabs>

      {/* ── Overview ───────────────────────────────────────────────────────── */}
      {tab === 'overview' && (
        dsLoading ? <OverviewSkeleton /> : (
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 space-y-4">
              <Card>
                <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  {[
                    ['Provenance ID',  dataset.provenance_id],
                    ['Data type',      dataTypeLbl],
                    ['Source org',     dataset.source_org],
                    ['Collector',      dataset.collector_name || '—'],
                    ['Collection date', formatDate(dataset.collection_date)],
                    ['Ref period',     dataset.ref_period_start ? `${formatDate(dataset.ref_period_start)} – ${formatDate(dataset.ref_period_end)}` : '—'],
                    ['Frequency',      FREQUENCIES.find((f) => f.value === dataset.frequency)?.label ?? dataset.frequency ?? '—'],
                    ['Unit',           dataset.unit || '—'],
                    ['License',        dataset.license],
                    ['Version',        `v${dataset.version}`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-muted">{k}</dt>
                      <dd className="text-text font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Card>

              {dataset.description && (
                <Card>
                  <CardHeader><CardTitle>Description</CardTitle></CardHeader>
                  <p className="text-sm text-text leading-relaxed">{dataset.description}</p>
                </Card>
              )}

              {dataset.methodology && (
                <Card>
                  <CardHeader><CardTitle>Methodology</CardTitle></CardHeader>
                  <p className="text-sm text-text leading-relaxed">{dataset.methodology}</p>
                </Card>
              )}
            </div>

            <div className="space-y-4">
              <Card>
                <CardHeader><CardTitle>Quality Score</CardTitle></CardHeader>
                <div className="flex flex-col items-center gap-2">
                  <QualityScore score={dataset.quality_score} size="lg" />
                  <QualityBar score={dataset.quality_score} />
                </div>
              </Card>

              <Card>
                <CardHeader><CardTitle>Lifecycle</CardTitle></CardHeader>
                <div className="space-y-3 text-xs">
                  {[
                    ['Submitted', dataset.submitted_by_name,  formatDateTime(dataset.submitted_at)],
                    ['Validated', dataset.validated_by_name,  formatDateTime(dataset.validated_at)],
                    ['Promoted',  dataset.promoted_by_name,   formatDateTime(dataset.promoted_at)],
                  ].map(([label, who, when]) => (
                    <div key={label}>
                      <p className="text-muted uppercase tracking-wide text-[10px]">{label}</p>
                      <p className="text-text">{who || '—'}</p>
                      <p className="text-muted">{when || '—'}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {(dataset.sector_scope?.length > 0 || dataset.geography_scope?.length > 0) && (
                <Card>
                  <CardHeader><CardTitle>Taxonomy</CardTitle></CardHeader>
                  <div className="flex flex-wrap gap-1.5">
                    {dataset.sector_scope?.map((s) => (
                      <Badge key={s.id} variant="info" size="xs">{s.name}</Badge>
                    ))}
                    {dataset.geography_scope?.map((g) => (
                      <Badge key={g.id} variant="default" size="xs">{g.name}</Badge>
                    ))}
                  </div>
                </Card>
              )}

              {canEditCatalog && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Globe size={13} className="text-accent shrink-0" />
                      <CardTitle>Catalog Settings</CardTitle>
                    </div>
                  </CardHeader>
                  <div className="space-y-4">
                    {/* Access tiers */}
                    <div>
                      <SelectSearch
                        label="Access tiers"
                        isMulti
                        options={ACCESS_TIERS}
                        value={catalogTiers}
                        onChange={handleCatalogTierChange}
                        isDisabled={tierMutation.isPending}
                      />
                      {tierMutation.isPending && (
                        <div className="flex items-center gap-1 mt-1">
                          <Loader2 size={10} className="animate-spin text-accent" />
                          <span className="text-[10px] text-muted">Saving…</span>
                        </div>
                      )}
                      {tierMutation.isError && (
                        <div className="flex items-center gap-1.5 mt-1 text-danger">
                          <AlertCircle size={10} className="shrink-0" />
                          <span className="text-[10px]">
                            {tierMutation.error?.response?.data?.detail ?? 'Failed to save access tiers'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Publish toggle */}
                    <div>
                      <label className={`flex items-center gap-3 ${publishMutation.isPending ? 'opacity-60' : 'cursor-pointer'}`}>
                        <div
                          role="checkbox"
                          aria-checked={catalogPublished}
                          onClick={handlePublishToggle}
                          className={[
                            'w-9 h-5 rounded-full transition-colors shrink-0',
                            publishMutation.isPending ? 'cursor-not-allowed' : 'cursor-pointer',
                            catalogPublished ? 'bg-accent' : 'bg-border2',
                          ].join(' ')}
                        >
                          <div className={[
                            'w-4 h-4 rounded-full bg-white shadow-sm mt-0.5 transition-transform',
                            catalogPublished ? 'translate-x-4' : 'translate-x-0.5',
                          ].join(' ')} />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm text-text font-medium">Published</p>
                            {publishMutation.isPending && (
                              <Loader2 size={10} className="animate-spin text-accent" />
                            )}
                          </div>
                          <p className="text-xs text-muted">
                            {catalogPublished ? 'Visible in the public catalog' : 'Hidden from catalog'}
                          </p>
                        </div>
                      </label>
                      {publishMutation.isError && (
                        <div className="flex items-center gap-1.5 mt-1 text-danger">
                          <AlertCircle size={10} className="shrink-0" />
                          <span className="text-[10px]">
                            {publishMutation.error?.response?.data?.detail ?? 'Failed to update publish status'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        )
      )}

      {/* ── Schema ─────────────────────────────────────────────────────────── */}
      {tab === 'schema' && (
        dsLoading ? <SchemaSkeleton /> : (
          <Card>
            <CardHeader><CardTitle>Column Definitions</CardTitle></CardHeader>
            {dataset.columns?.length === 0 ? (
              <p className="text-sm text-muted py-4">No columns defined.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted">
                    <th className="text-left pb-2 pr-4">Key</th>
                    <th className="text-left pb-2 pr-4">Label</th>
                    <th className="text-left pb-2 pr-4">Type</th>
                    <th className="text-left pb-2">Required</th>
                  </tr>
                </thead>
                <tbody>
                  {dataset.columns?.map((col) => (
                    <tr key={col.id} className="border-b border-border/50">
                      <td className="py-2 pr-4 font-mono text-xs text-muted">{col.key}</td>
                      <td className="py-2 pr-4 text-text">{col.label}</td>
                      <td className="py-2 pr-4">
                        <Badge variant="default" size="xs">{col.data_type}</Badge>
                      </td>
                      <td className="py-2">
                        {col.required
                          ? <Badge variant="danger" size="xs">Required</Badge>
                          : <span className="text-muted text-xs">Optional</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        )
      )}

      {/* ── Rows ───────────────────────────────────────────────────────────── */}
      {tab === 'rows' && (
        <div className="space-y-3">
          {!rowsLoading && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">
                {dsLoading ? '' : `${dataset.row_count} rows`}
              </p>
              <Link to={`/datasets/${id}/rows`}>
                <Button variant="secondary" size="sm">View all rows →</Button>
              </Link>
            </div>
          )}
          <RowPreviewTable
            rows={rowPreviewData?.results ?? []}
            columns={dataset?.columns ?? []}
            isLoading={rowsLoading}
            total={rowPreviewData?.count ?? 0}
          />
        </div>
      )}

      {/* ── Files ──────────────────────────────────────────────────────────── */}
      {tab === 'files' && (
        <div className="space-y-4">
          {canUpload && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Upload size={14} />}
                loading={submitIngestion.isPending}
                onClick={() => document.getElementById('file-ingest-raw').click()}
              >
                Submit raw data
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Upload size={14} />}
                loading={uploadFile.isPending}
                onClick={() => document.getElementById('file-upload-attachment').click()}
              >
                Upload attachment
              </Button>
              <input
                id="file-ingest-raw"
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={handleSubmitIngestion}
              />
              <input
                id="file-upload-attachment"
                type="file"
                accept=".pdf,.doc,.docx,.txt,.zip"
                className="hidden"
                onChange={(e) => handleFileUpload(e, 'attachment')}
              />
            </div>
          )}

          {ingestionJob && (
            <IngestionStatusCard
              job={ingestionJob}
              onRetry={() => {
                setIngestionJob(null)
                navigate({
                  search: (prev) => { const { pending_job: _, ...rest } = prev; return rest },
                  replace: true,
                })
              }}
            />
          )}

          {filesLoading ? (
            <FilesSkeleton />
          ) : fileList.length === 0 ? (
            <p className="text-sm text-muted py-4">No files attached.</p>
          ) : (
            <div className="space-y-2">
              {fileList.map((f) => (
                <div key={f.id} className="flex items-center gap-3 p-3 bg-surface2 rounded-md border border-border">
                  <FileText size={16} className="text-muted shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text truncate">{f.file_name}</p>
                    <p className="text-xs text-muted">
                      {FILE_KINDS.find((k) => k.value === f.kind)?.label ?? f.kind}
                      {' · '}{f.size_display}
                      {' · '}{formatDate(f.uploaded_at)}
                    </p>
                  </div>
                  <a href={f.file_url} target="_blank" rel="noreferrer">
                    <Button variant="ghost" size="xs" leftIcon={<Download size={12} />}>Download</Button>
                  </a>
                  {canEdit && (
                    <Button
                      variant="ghost"
                      size="xs"
                      loading={deleteFile.isPending}
                      onClick={() => deleteFile.mutate({ datasetId: id, fileId: f.id })}
                    >
                      <Trash2 size={12} className="text-danger" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Audit history ───────────────────────────────────────────────────── */}
      {tab === 'audit' && (
        <Card>
          <CardHeader><CardTitle>Audit History</CardTitle></CardHeader>
          {historyLoading ? (
            <HistorySkeleton />
          ) : (
            <AuditFeed
              entries={(history?.results ?? history ?? []).map((e) => ({
                ...e,
                actor_name: e.actor_name || e.actor_role,
              }))}
            />
          )}
        </Card>
      )}

      {/* ── Edit Sheet ─────────────────────────────────────────────────────── */}
      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Dataset" width="max-w-2xl">
        <DatasetEditForm dataset={dataset} onSuccess={() => setEditOpen(false)} />
      </Sheet>

      {/* ── Promote Modal ───────────────────────────────────────────────────── */}
      <Modal
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        title={`Promote to ${dataset?.layer === 'bronze' ? 'Silver' : 'Gold'}`}
        description="Add optional notes about this promotion."
      >
        <div className="space-y-4">
          <textarea
            className="w-full h-24 rounded-md border border-border bg-surface text-text text-sm px-3 py-2 placeholder:text-muted resize-none focus:outline-none focus:border-border2"
            placeholder="Promotion notes (optional)…"
            value={promoteNotes}
            onChange={(e) => setPromoteNotes(e.target.value)}
          />
          <div className="flex gap-3">
            <Button onClick={handlePromote} loading={promote.isPending}>Confirm Promotion</Button>
            <Button variant="ghost" onClick={() => setPromoteOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* ── Demote Modal ────────────────────────────────────────────────────── */}
      <Modal
        open={demoteOpen}
        onClose={() => setDemoteOpen(false)}
        title={`Request Demotion to ${dataset?.layer === 'gold' ? 'Silver' : 'Bronze'}`}
        description="This creates a request that must be approved before the dataset is moved down."
      >
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-lg bg-danger/10 border border-danger/20 px-3 py-2 text-xs text-danger">
            <ArrowDownCircle size={13} className="shrink-0 mt-0.5" />
            <span>
              This will move the dataset from <strong>{dataset?.layer}</strong> down to{' '}
              <strong>{dataset?.layer === 'gold' ? 'silver' : 'bronze'}</strong>.
              A reviewer must approve the request before any change takes effect.
            </span>
          </div>
          <textarea
            className="w-full h-24 rounded-md border border-border bg-surface text-text text-sm px-3 py-2 placeholder:text-muted resize-none focus:outline-none focus:border-border2"
            placeholder="Reason for demotion (recommended)…"
            value={demoteNotes}
            onChange={(e) => setDemoteNotes(e.target.value)}
          />
          {demoteError && <p className="text-xs text-danger">{demoteError}</p>}
          <div className="flex gap-3">
            <Button variant="danger" onClick={handleDemote} loading={demote.isPending}>
              Submit Demotion Request
            </Button>
            <Button variant="ghost" onClick={() => setDemoteOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
