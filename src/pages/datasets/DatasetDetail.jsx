import { useState } from 'react'
import { useParams, useNavigate, Link } from '@tanstack/react-router'
import {
  ArrowUpCircle, Archive, Edit, Upload, Plus, Trash2,
  FileText, Download, GitBranch, History
} from 'lucide-react'
import { useDataset, usePromoteDataset, useArchiveDataset, useDatasetFiles,
  useUploadDatasetFile, useDeleteDatasetFile } from '@/hooks/useDatasets'
import { useEntityHistory } from '@/hooks/useAudit'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Sheet from '@/components/ui/Sheet'
import Modal from '@/components/ui/Modal'
import { PageSpinner } from '@/components/ui/Spinner'
import LayerBadge from '@/components/common/LayerBadge'
import PipelineStatusBar from '@/components/common/PipelineStatusBar'
import QualityScore, { QualityBar } from '@/components/common/QualityScore'
import AuditFeed from '@/components/common/AuditFeed'
import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { PERMS, DATA_TYPES, FREQUENCIES, FILE_KINDS } from '@/constants'
import { formatDate, formatDateTime, formatFileSize } from '@/utils/format'
import DatasetEditForm from './DatasetEdit'

export default function DatasetDetailPage() {
  const { id } = useParams({ strict: false })
  const { user, hasPermission } = useAuth()
  const navigate = useNavigate()

  const { data: dataset, isLoading } = useDataset(id)
  const { data: files } = useDatasetFiles(id)
  const { data: history } = useEntityHistory('Dataset', id)
  const promote  = usePromoteDataset()
  const archive  = useArchiveDataset()
  const uploadFile = useUploadDatasetFile()
  const deleteFile = useDeleteDatasetFile()

  const [tab, setTab] = useState('overview')
  const [editOpen, setEditOpen] = useState(false)
  const [promoteOpen, setPromoteOpen] = useState(false)
  const [promoteNotes, setPromoteNotes] = useState('')
  const [fileInput, setFileInput] = useState(null)

  if (isLoading) return <PageSpinner />
  if (!dataset) return null

  const canEdit = user?.role === 'admin' || dataset.submitted_by === user?.id
  const canPromote =
    (dataset.layer === 'bronze' && hasPermission(PERMS.VALIDATE_SILVER)) ||
    (dataset.layer === 'silver' && hasPermission(PERMS.PROMOTE_GOLD))
  const canArchive = hasPermission(PERMS.MANAGE_ACCESS) || user?.role === 'admin'
  const canUpload  = hasPermission(PERMS.INGEST_BRONZE)

  const dataTypeLbl = DATA_TYPES.find((t) => t.value === dataset.data_type)?.label ?? dataset.data_type

  async function handlePromote() {
    await promote.mutateAsync({ id, notes: promoteNotes })
    setPromoteOpen(false)
    setPromoteNotes('')
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    fd.append('kind', 'attachment')
    await uploadFile.mutateAsync({ datasetId: id, formData: fd })
  }

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      {/* Back + header */}
      <div>
        <Link to="/datasets" className="text-xs text-muted hover:text-text mb-3 inline-block">← Datasets</Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <LayerBadge layer={dataset.layer} />
              {dataset.is_archived && <Badge variant="warning" size="xs">Archived</Badge>}
            </div>
            <h1 className="font-heading text-2xl text-text">{dataset.name}</h1>
            <p className="text-sm text-muted mt-0.5">
              {dataTypeLbl} · {dataset.source_org}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {canPromote && !dataset.is_archived && (
              <Button
                size="sm"
                leftIcon={<ArrowUpCircle size={14} />}
                onClick={() => setPromoteOpen(true)}
              >
                Promote
              </Button>
            )}
            {canEdit && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Edit size={14} />}
                onClick={() => setEditOpen(true)}
              >
                Edit
              </Button>
            )}
            {canArchive && !dataset.is_archived && (
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Archive size={14} />}
                loading={archive.isPending}
                onClick={() => archive.mutate(id)}
              >
                Archive
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <PipelineStatusBar currentLayer={dataset.layer} />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onChange={setTab}>
        <TabList>
          <Tab value="overview">Overview</Tab>
          <Tab value="schema" count={dataset.columns?.length}>Schema</Tab>
          <Tab value="rows" count={dataset.row_count}>Rows</Tab>
          <Tab value="files" count={(files?.results ?? files ?? []).length}>Files</Tab>
          <Tab value="audit">History</Tab>
        </TabList>
      </Tabs>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-4">
            <Card>
              <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {[
                  ['Provenance ID', dataset.provenance_id],
                  ['Data type', dataTypeLbl],
                  ['Source org', dataset.source_org],
                  ['Collector', dataset.collector_name || '—'],
                  ['Collection date', formatDate(dataset.collection_date)],
                  ['Ref period', dataset.ref_period_start ? `${formatDate(dataset.ref_period_start)} – ${formatDate(dataset.ref_period_end)}` : '—'],
                  ['Frequency', FREQUENCIES.find((f) => f.value === dataset.frequency)?.label ?? dataset.frequency ?? '—'],
                  ['Unit', dataset.unit || '—'],
                  ['License', dataset.license],
                  ['Version', `v${dataset.version}`],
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
                  ['Submitted', dataset.submitted_by_name, formatDateTime(dataset.submitted_at)],
                  ['Validated', dataset.validated_by_name, formatDateTime(dataset.validated_at)],
                  ['Promoted', dataset.promoted_by_name, formatDateTime(dataset.promoted_at)],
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
                <div className="space-y-2">
                  {dataset.sector_scope?.map((s) => (
                    <Badge key={s.id} variant="info" size="xs">{s.name}</Badge>
                  ))}
                  {dataset.geography_scope?.map((g) => (
                    <Badge key={g.id} variant="default" size="xs">{g.name}</Badge>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Schema */}
      {tab === 'schema' && (
        <Card>
          <CardHeader>
            <CardTitle>Column Definitions</CardTitle>
          </CardHeader>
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
                      {col.required ? (
                        <Badge variant="danger" size="xs">Required</Badge>
                      ) : (
                        <span className="text-muted text-xs">Optional</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      )}

      {/* Rows */}
      {tab === 'rows' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted">{dataset.row_count} rows</p>
            <Link to={`/datasets/${id}/rows`}>
              <Button variant="secondary" size="sm">View all rows →</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Files */}
      {tab === 'files' && (
        <div className="space-y-4">
          {canUpload && (
            <div>
              <label className="cursor-pointer">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Upload size={14} />}
                  loading={uploadFile.isPending}
                  onClick={() => document.getElementById('file-upload').click()}
                >
                  Upload file
                </Button>
                <input id="file-upload" type="file" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          )}
          {(files?.results ?? files ?? []).length === 0 ? (
            <p className="text-sm text-muted py-4">No files attached.</p>
          ) : (
            <div className="space-y-2">
              {(files?.results ?? files ?? []).map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-3 p-3 bg-surface2 rounded-md border border-border"
                >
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
                    <Button variant="ghost" size="xs" leftIcon={<Download size={12} />}>
                      Download
                    </Button>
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

      {/* Audit history */}
      {tab === 'audit' && (
        <Card>
          <CardHeader><CardTitle>Audit History</CardTitle></CardHeader>
          <AuditFeed
            entries={(history?.results ?? history ?? []).map((e) => ({
              ...e,
              actor_name: e.actor_name || e.actor_role,
            }))}
          />
        </Card>
      )}

      {/* Edit Sheet */}
      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Dataset" width="max-w-2xl">
        <DatasetEditForm dataset={dataset} onSuccess={() => setEditOpen(false)} />
      </Sheet>

      {/* Promote Modal */}
      <Modal
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        title={`Promote to ${dataset.layer === 'bronze' ? 'Silver' : 'Gold'}`}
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
    </div>
  )
}
