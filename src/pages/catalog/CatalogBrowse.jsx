import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Plus, Search } from 'lucide-react'
import { useCatalog, useCreateCatalog } from '@/hooks/useCatalog'
import { useDatasets } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Badge from '@/components/ui/Badge'
import { NativeSelect } from '@/components/ui/Select'
import Select from '@/components/ui/Select'
import Pagination from '@/components/ui/Pagination'
import { PageSpinner } from '@/components/ui/Spinner'
import EmptyState from '@/components/ui/EmptyState'
import Sheet from '@/components/ui/Sheet'
import { Textarea } from '@/components/ui/Input'
import { PERMS, CATALOG_STATUSES, ACCESS_TIERS } from '@/constants'
import { formatDate } from '@/utils/format'
import QualityScore from '@/components/common/QualityScore'

const STATUS_VARIANT = {
  draft: 'default', in_review: 'warning', published: 'success', archived: 'info',
}

export default function CatalogBrowsePage() {
  const { hasPermission } = useAuth()
  const navigate = useNavigate()
  const canPublish = hasPermission(PERMS.PUBLISH_DATASET)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(canPublish ? '' : 'published')
  const [tier, setTier] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)

  const { data, isLoading } = useCatalog({
    page,
    ...(search && { search }),
    ...(status && { status }),
    ...(tier   && { access_tier: tier }),
  })
  const entries = data?.results ?? []

  return (
    <div className="p-8 max-w-screen-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl text-text">Catalog</h1>
          <p className="text-sm text-muted">{data?.count ?? 0} entries</p>
        </div>
        {canPublish && (
          <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
            New Draft
          </Button>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Input
          placeholder="Search catalog…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search size={14} />}
          className="w-64"
        />
        {canPublish && (
          <NativeSelect
            options={CATALOG_STATUSES}
            placeholder="All statuses"
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1) }}
            className="w-40"
          />
        )}
        <NativeSelect
          options={ACCESS_TIERS}
          placeholder="All tiers"
          value={tier}
          onChange={(e) => { setTier(e.target.value); setPage(1) }}
          className="w-40"
        />
      </div>

      {isLoading ? (
        <PageSpinner />
      ) : entries.length === 0 ? (
        <EmptyState title="No catalog entries found" />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-5">
            {entries.map((entry) => (
              <Link key={entry.id} to={`/catalog/${entry.id}`}>
                <Card className="hover:border-border2 transition-colors cursor-pointer h-full flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <h3 className="text-sm font-semibold text-text line-clamp-2">{entry.title}</h3>
                    <Badge variant={STATUS_VARIANT[entry.status] ?? 'default'} size="xs" className="shrink-0">
                      {entry.status?.replace('_', ' ')}
                    </Badge>
                  </div>
                  {entry.description && (
                    <p className="text-xs text-muted line-clamp-2 mb-3 flex-1">{entry.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-border">
                    <Badge variant="default" size="xs">{entry.access_tier?.replace('_', ' ')}</Badge>
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <QualityScore score={entry.quality_score} />
                      {entry.download_count > 0 && (
                        <span>{entry.download_count} DL</span>
                      )}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
          <Pagination page={page} total={data?.count ?? 0} onChange={setPage} />
        </>
      )}

      <Sheet open={createOpen} onClose={() => setCreateOpen(false)} title="New Catalog Draft" width="max-w-xl">
        <CreateCatalogForm onSuccess={(id) => { setCreateOpen(false); navigate({ to: `/catalog/${id}` }) }} />
      </Sheet>
    </div>
  )
}

function CreateCatalogForm({ onSuccess }) {
  const create = useCreateCatalog()
  const { data: datasets } = useDatasets({ layer: 'gold', page_size: 100 })
  const [form, setForm] = useState({
    title: '', description: '', methodology: '', license: 'CC BY 4.0',
    access_tier: 'public_free', version: '0.1', records: [],
  })
  const [error, setError] = useState('')

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })) }

  const recordOptions = (datasets?.results ?? []).map((d) => ({ value: d.id, label: d.name }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const result = await create.mutateAsync({
        ...form,
        records: form.records.map((r) => r.value),
      })
      onSuccess?.(result.id)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to create catalog entry.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="bg-danger/10 border border-danger/20 rounded-md px-3 py-2 text-xs text-danger">{error}</div>}
      <Input label="Title *" value={form.title} onChange={(e) => set('title', e.target.value)} required />
      <Textarea label="Description" rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
      <Textarea label="Methodology" rows={2} value={form.methodology} onChange={(e) => set('methodology', e.target.value)} />
      <div className="grid grid-cols-2 gap-4">
        <NativeSelect label="Access tier" options={ACCESS_TIERS} value={form.access_tier} onChange={(e) => set('access_tier', e.target.value)} />
        <Input label="Version" value={form.version} onChange={(e) => set('version', e.target.value)} />
      </div>
      <Select
        label="Gold datasets"
        isMulti
        options={recordOptions}
        value={form.records}
        onChange={(v) => set('records', v)}
        placeholder="Attach Gold datasets…"
      />
      <Button type="submit" loading={create.isPending} disabled={!form.title}>Create Draft</Button>
    </form>
  )
}
