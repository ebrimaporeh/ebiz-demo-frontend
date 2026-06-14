import { useState } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { Download, Send, Globe, Archive, Edit } from 'lucide-react'
import {
  useCatalogEntry, useCatalogVersions, useDownloadCatalog,
  useSubmitCatalogForReview, usePublishCatalog, useArchiveCatalog, useUpdateCatalog,
} from '@/hooks/useCatalog'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Sheet from '@/components/ui/Sheet'
import Modal from '@/components/ui/Modal'
import Input, { Textarea } from '@/components/ui/Input'
import { NativeSelect } from '@/components/ui/Select'
import { PageSpinner } from '@/components/ui/Spinner'
import QualityScore from '@/components/common/QualityScore'
import { PERMS, ACCESS_TIERS, CATALOG_STATUSES } from '@/constants'
import { formatDate, formatDateTime } from '@/utils/format'

const STATUS_VARIANT = {
  draft: 'default', in_review: 'warning', published: 'success', archived: 'info',
}

export default function CatalogDetailPage() {
  const { id } = useParams({ strict: false })
  const { hasPermission } = useAuth()
  const canPublish = hasPermission(PERMS.PUBLISH_DATASET)

  const { data: entry, isLoading } = useCatalogEntry(id)
  const { data: versions } = useCatalogVersions(id)
  const download    = useDownloadCatalog()
  const submit      = useSubmitCatalogForReview()
  const publish     = usePublishCatalog()
  const archiveCmd  = useArchiveCatalog()
  const update      = useUpdateCatalog()

  const [editOpen,    setEditOpen]    = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [publishForm, setPublishForm] = useState({ version: '', version_notes: '' })

  if (isLoading) return <PageSpinner />
  if (!entry) return null

  const isPublished  = entry.status === 'published'
  const isDraft      = entry.status === 'draft'
  const isInReview   = entry.status === 'in_review'

  return (
    <div className="p-8 max-w-screen-xl space-y-6">
      <Link to="/catalog" className="text-xs text-muted hover:text-text mb-2 inline-block">← Catalog</Link>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Badge variant={STATUS_VARIANT[entry.status] ?? 'default'} size="sm">
              {entry.status?.replace('_', ' ')}
            </Badge>
            <span className="text-xs text-muted">v{entry.version}</span>
          </div>
          <h1 className="font-heading text-2xl text-text">{entry.title}</h1>
          <p className="text-sm text-muted mt-0.5">
            {ACCESS_TIERS.find((t) => t.value === entry.access_tier)?.label ?? entry.access_tier}
            {' · '}{entry.download_count} downloads
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPublished && (
            <Button
              size="sm"
              leftIcon={<Download size={14} />}
              loading={download.isPending}
              onClick={() => download.mutate(id)}
            >
              Download
            </Button>
          )}
          {canPublish && isDraft && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Send size={14} />}
              loading={submit.isPending}
              onClick={() => submit.mutate(id)}
            >
              Submit for Review
            </Button>
          )}
          {canPublish && isInReview && (
            <Button
              size="sm"
              leftIcon={<Globe size={14} />}
              onClick={() => setPublishOpen(true)}
            >
              Publish
            </Button>
          )}
          {canPublish && (isDraft || isInReview) && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Edit size={14} />}
              onClick={() => setEditOpen(true)}
            >
              Edit
            </Button>
          )}
          {canPublish && (isPublished || isInReview) && (
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Archive size={14} />}
              loading={archiveCmd.isPending}
              onClick={() => archiveCmd.mutate(id)}
            >
              Archive
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-5">
          {entry.description && (
            <Card>
              <CardHeader><CardTitle>Description</CardTitle></CardHeader>
              <p className="text-sm text-text leading-relaxed">{entry.description}</p>
            </Card>
          )}
          {entry.methodology && (
            <Card>
              <CardHeader><CardTitle>Methodology</CardTitle></CardHeader>
              <p className="text-sm text-text leading-relaxed">{entry.methodology}</p>
            </Card>
          )}
          {entry.records?.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Attached Datasets ({entry.records.length})</CardTitle></CardHeader>
              <div className="space-y-2">
                {entry.records.map((r) => (
                  <Link key={r.id} to={`/datasets/${r.id}`}
                    className="flex items-center justify-between p-3 bg-surface2 rounded-md hover:bg-border transition-colors"
                  >
                    <span className="text-sm font-medium text-text">{r.name}</span>
                    <span className="text-xs text-muted">[GOLD]</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}

          {versions?.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Version History</CardTitle></CardHeader>
              <div className="space-y-2">
                {(Array.isArray(versions) ? versions : versions?.results ?? []).map((v) => (
                  <div key={v.id} className="flex items-center justify-between p-2 border-b border-border last:border-0">
                    <div>
                      <span className="text-xs font-mono text-accent">v{v.version}</span>
                      {v.notes && <span className="text-xs text-muted ml-2">{v.notes}</span>}
                    </div>
                    <span className="text-xs text-muted">{formatDate(v.date)}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <dl className="space-y-2 text-xs">
              {[
                ['Access tier', ACCESS_TIERS.find((t) => t.value === entry.access_tier)?.label],
                ['License', entry.license],
                ['Version', `v${entry.version}`],
                ['Quality', <QualityScore score={entry.quality_score} />],
                ['Downloads', entry.download_count],
                ['Created by', entry.created_by_name],
                ['Published at', entry.published_at ? formatDate(entry.published_at) : '—'],
                ['Last updated', formatDate(entry.last_updated)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-text font-medium text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </div>

      {/* Edit Sheet */}
      <Sheet open={editOpen} onClose={() => setEditOpen(false)} title="Edit Catalog Entry" width="max-w-xl">
        <EditCatalogForm entry={entry} update={update} onSuccess={() => setEditOpen(false)} />
      </Sheet>

      {/* Publish Modal */}
      <Modal open={publishOpen} onClose={() => setPublishOpen(false)} title="Publish Catalog Entry">
        <div className="space-y-4">
          <Input
            label="Version (optional)"
            placeholder="e.g. 1.0"
            value={publishForm.version}
            onChange={(e) => setPublishForm((f) => ({ ...f, version: e.target.value }))}
          />
          <Textarea
            label="Version notes"
            rows={2}
            value={publishForm.version_notes}
            onChange={(e) => setPublishForm((f) => ({ ...f, version_notes: e.target.value }))}
          />
          <div className="flex gap-3">
            <Button
              leftIcon={<Globe size={14} />}
              loading={publish.isPending}
              onClick={() => publish.mutate({ id, data: publishForm }, { onSuccess: () => setPublishOpen(false) })}
            >
              Publish
            </Button>
            <Button variant="ghost" onClick={() => setPublishOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function EditCatalogForm({ entry, update, onSuccess }) {
  const [form, setForm] = useState({
    title:       entry.title,
    description: entry.description ?? '',
    methodology: entry.methodology ?? '',
    license:     entry.license ?? 'CC BY 4.0',
    access_tier: entry.access_tier,
  })
  const [error, setError] = useState('')

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      await update.mutateAsync({ id: entry.id, data: form })
      onSuccess?.()
    } catch { setError('Failed to update.') }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>}
      <Input label="Title" value={form.title} onChange={(e) => set('title', e.target.value)} />
      <Textarea label="Description" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
      <Textarea label="Methodology" rows={2} value={form.methodology} onChange={(e) => set('methodology', e.target.value)} />
      <NativeSelect label="Access tier" options={ACCESS_TIERS} value={form.access_tier} onChange={(e) => set('access_tier', e.target.value)} />
      <Button type="submit" loading={update.isPending}>Save changes</Button>
    </form>
  )
}
