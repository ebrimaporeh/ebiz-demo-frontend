import { useState, useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Plus, Search, Archive, RotateCcw, ExternalLink,
  CheckCircle, User, Globe, Loader2, AlertCircle,
} from 'lucide-react'
import { useDatasets, useDataset, useUpdateDataset } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select, { SelectSearch } from '@/components/ui/Select'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import { Tabs, TabList, Tab } from '@/components/ui/Tabs'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import LayerBadge from '@/components/common/LayerBadge'
import PipelineStatusBar from '@/components/common/PipelineStatusBar'
import QualityScore, { QualityBar } from '@/components/common/QualityScore'
import Badge from '@/components/ui/Badge'
import Sheet from '@/components/ui/Sheet'
import DatasetCreateForm from './DatasetCreate'
import { PERMS, DATA_TYPES, ACCESS_TIERS, ROUTES } from '@/constants'
import { formatDate } from '@/utils/format'

// ── skeleton helper ───────────────────────────────────────────────────────────

function Sk({ className }) {
  return <div className={`animate-pulse rounded bg-border ${className}`} />
}

// ── Dataset preview sheet ─────────────────────────────────────────────────────

function DatasetPreviewSheet({ listItem, onClose }) {
  const navigate          = useNavigate()
  const { hasPermission } = useAuth()
  const { data: detail, isLoading } = useDataset(listItem?.id)
  const tierMutation    = useUpdateDataset()
  const publishMutation = useUpdateDataset()

  // Use list-item data immediately; enrich with detail as it arrives
  const ds          = detail ?? listItem
  const dataTypeLbl = DATA_TYPES.find((t) => t.value === ds?.data_type)?.label ?? ds?.data_type
  const canValidate    = hasPermission(PERMS.VALIDATE_SILVER) && ds?.layer === 'bronze'
  const canEditCatalog = hasPermission(PERMS.PROMOTE_GOLD) && ds?.layer === 'gold'

  const [accessTiers, setAccessTiers] = useState([])
  const [isPublished, setIsPublished] = useState(false)

  useEffect(() => {
    if (!detail) return
    setAccessTiers(Array.isArray(detail.access_tier) ? detail.access_tier : (detail.access_tier ? [detail.access_tier] : []))
    setIsPublished(detail.is_published ?? false)
  }, [detail?.id])

  function handleTierChange(opts) {
    const tiers = opts ? opts.map((o) => o.value) : []
    setAccessTiers(tiers)
    tierMutation.mutate({ id: ds.id, data: { access_tier: tiers } })
  }

  function handlePublishToggle() {
    if (publishMutation.isPending) return
    const next = !isPublished
    setIsPublished(next)
    publishMutation.mutate({ id: ds.id, data: { is_published: next } })
  }

  return (
    <Sheet
      open={!!listItem}
      onClose={onClose}
      title={ds?.name ?? ''}
      description={ds ? `${dataTypeLbl} · ${ds.source_org}` : ''}
      width="max-w-lg"
      footer={
        <div className="flex items-center gap-2">
          <Button
            onClick={() => navigate({ to: ROUTES.DATASET_DETAIL(ds?.id) })}
            leftIcon={<ExternalLink size={13} />}
          >
            View Full Details
          </Button>
          {canValidate && (
            <Button
              variant="secondary"
              onClick={() => navigate({ to: ROUTES.PIPELINE_VALIDATE(ds?.id) })}
            >
              Validate
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>Close</Button>
        </div>
      }
    >
      {!ds ? null : (
        <div className="space-y-5">
          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <LayerBadge layer={ds.layer} />
            {ds.is_archived && <Badge variant="warning" size="xs">Archived</Badge>}
          </div>

          {/* Pipeline bar */}
          <PipelineStatusBar currentLayer={ds.layer} />

          {/* Quality */}
          <div className="flex items-center gap-4">
            <QualityScore score={ds.quality_score} size="md" />
            <div className="flex-1">
              <p className="text-xs text-muted mb-1">Quality score</p>
              <QualityBar score={ds.quality_score} />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Rows',    value: isLoading ? null : (detail?.row_count ?? ds.row_count ?? 0).toLocaleString() },
              { label: 'Columns', value: isLoading ? null : (detail?.columns?.length ?? '—') },
              { label: 'Version', value: isLoading ? null : (detail ? `v${detail.version}` : '—') },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border border-border bg-surface2 px-3 py-2.5 text-center">
                <p className="text-xs text-muted">{label}</p>
                {value === null
                  ? <Sk className="mx-auto mt-1 h-4 w-10" />
                  : <p className="text-sm font-semibold text-text mt-0.5">{value}</p>}
              </div>
            ))}
          </div>

          {/* Provenance */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted">
              <User size={13} className="shrink-0" />
              <span>Submitted by</span>
              {isLoading
                ? <Sk className="h-3 w-24" />
                : <span className="text-text font-medium">{detail?.submitted_by_name ?? '—'}</span>}
              <span className="text-muted">· {formatDate(ds.submitted_at)}</span>
            </div>
            {isLoading
              ? <Sk className="h-3 w-36" />
              : detail?.validated_by_name && (
                  <div className="flex items-center gap-2 text-muted">
                    <CheckCircle size={13} className="shrink-0 text-success" />
                    <span>Validated by</span>
                    <span className="text-text font-medium">{detail.validated_by_name}</span>
                  </div>
                )}
          </div>

          {/* Description */}
          {isLoading ? (
            <div className="space-y-1.5">
              <Sk className="h-3 w-full" />
              <Sk className="h-3 w-5/6" />
              <Sk className="h-3 w-4/6" />
            </div>
          ) : detail?.description ? (
            <div>
              <p className="text-xs text-muted uppercase tracking-wide mb-1">Description</p>
              <p className="text-sm text-text leading-relaxed line-clamp-4">{detail.description}</p>
            </div>
          ) : null}

          {/* Taxonomy */}
          {!isLoading && (detail?.sector_scope?.length > 0 || detail?.geography_scope?.length > 0) && (
            <div>
              <p className="text-xs text-muted uppercase tracking-wide mb-2">Taxonomy</p>
              <div className="flex flex-wrap gap-1.5">
                {detail.sector_scope?.map((s) => <Badge key={s.id} variant="info"    size="xs">{s.name}</Badge>)}
                {detail.geography_scope?.map((g) => <Badge key={g.id} variant="default" size="xs">{g.name}</Badge>)}
              </div>
            </div>
          )}

          {/* Catalog Settings — Gold only, curator only */}
          {canEditCatalog && (
            <div className="rounded-lg border border-border bg-surface2 p-4 space-y-4">
              <div className="flex items-center gap-2">
                <Globe size={13} className="text-accent shrink-0" />
                <p className="text-xs font-medium text-text uppercase tracking-wide">Catalog Settings</p>
              </div>

              {/* Access tiers */}
              <div>
                {isLoading ? (
                  <Sk className="h-9 w-full rounded-md" />
                ) : (
                  <SelectSearch
                    label="Access tiers"
                    isMulti
                    options={ACCESS_TIERS}
                    value={accessTiers}
                    onChange={handleTierChange}
                    isDisabled={tierMutation.isPending}
                  />
                )}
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
                    aria-checked={isPublished}
                    onClick={handlePublishToggle}
                    className={[
                      'w-9 h-5 rounded-full transition-colors shrink-0',
                      publishMutation.isPending ? 'cursor-not-allowed' : 'cursor-pointer',
                      isPublished ? 'bg-accent' : 'bg-border2',
                    ].join(' ')}
                  >
                    <div className={[
                      'w-4 h-4 rounded-full bg-white shadow-sm mt-0.5 transition-transform',
                      isPublished ? 'translate-x-4' : 'translate-x-0.5',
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
                      {isPublished ? 'Visible in the public catalog' : 'Hidden from catalog'}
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
          )}
        </div>
      )}
    </Sheet>
  )
}

// ── page ──────────────────────────────────────────────────────────────────────

const LAYER_TABS = [
  { value: '',       label: 'All' },
  { value: 'bronze', label: 'Bronze' },
  { value: 'silver', label: 'Silver' },
  { value: 'gold',   label: 'Gold' },
]

export default function DatasetListPage() {
  const { hasPermission } = useAuth()
  const navigate          = useNavigate()

  const [layerTab,   setLayerTab]   = useState('')
  const [search,     setSearch]     = useState('')
  const [dataType,   setDataType]   = useState('')
  const [page,       setPage]       = useState(1)
  const [archived,   setArchived]   = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [preview,    setPreview]    = useState(null)   // list-item for the preview sheet

  const { data, isLoading, isFetching } = useDatasets({
    page, page_size: 20,
    ...(layerTab && { layer: layerTab }),
    ...(search   && { search }),
    ...(dataType && { data_type: dataType }),
    is_archived: archived,
  })
  const datasets = data?.results ?? []

  return (
    <div className="p-8 max-w-screen-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl text-text">Datasets</h1>
          <p className="text-sm text-muted mt-0.5">
            {data?.count ?? 0} dataset{data?.count !== 1 ? 's' : ''}
            {isFetching && !isLoading ? ' · refreshing…' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={archived ? <RotateCcw size={14} /> : <Archive size={14} />}
            onClick={() => { setArchived((v) => !v); setPage(1) }}
          >
            {archived ? 'Active' : 'Archived'}
          </Button>
          {hasPermission(PERMS.INGEST_BRONZE) && (
            <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
              Ingest Dataset
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Input
          placeholder="Search datasets…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          leftIcon={<Search size={14} />}
          className="w-64"
        />
        <Select
          options={DATA_TYPES}
          placeholder="All data types"
          value={dataType}
          onChange={(opt) => { setDataType(opt?.value ?? ''); setPage(1) }}
          isClearable
          wrapperClassName="w-44"
        />
      </div>

      {/* Layer tabs */}
      <Tabs value={layerTab} onChange={(v) => { setLayerTab(v); setPage(1) }}>
        <TabList>
          {LAYER_TABS.map((t) => (
            <Tab key={t.value} value={t.value}>{t.label}</Tab>
          ))}
        </TabList>
      </Tabs>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3 rounded-lg border border-border bg-surface">
              <div className="flex-1 space-y-1.5">
                <div className="h-3 w-48 rounded bg-border" />
                <div className="h-2.5 w-32 rounded bg-border" />
              </div>
              <div className="h-5 w-14 rounded-full bg-border" />
              <div className="h-2 w-24 rounded-full bg-border" />
            </div>
          ))}
        </div>
      ) : datasets.length === 0 ? (
        <EmptyState
          title="No datasets found"
          description="Try adjusting your filters, or ingest a new dataset."
          action={
            hasPermission(PERMS.INGEST_BRONZE) && (
              <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
                Ingest Dataset
              </Button>
            )
          }
        />
      ) : (
        <>
          <Table>
            <Thead>
              <tr>
                <Th>Name</Th>
                <Th>Layer</Th>
                <Th>Type</Th>
                <Th>Source</Th>
                <Th>Quality</Th>
                <Th>Submitted</Th>
              </tr>
            </Thead>
            <Tbody>
              {datasets.map((d) => (
                <Tr key={d.id} onClick={() => setPreview(d)}>
                  <Td>
                    <span className="font-medium text-text">{d.name}</span>
                  </Td>
                  <Td><LayerBadge layer={d.layer} /></Td>
                  <Td>
                    <span className="text-muted text-xs">
                      {DATA_TYPES.find((t) => t.value === d.data_type)?.label ?? d.data_type}
                    </span>
                  </Td>
                  <Td><span className="text-muted">{d.source_org}</span></Td>
                  <Td className="w-32"><QualityBar score={d.quality_score} /></Td>
                  <Td>
                    <span className="text-muted text-xs">{formatDate(d.submitted_at)}</span>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
          <Pagination page={page} total={data?.count ?? 0} onChange={setPage} />
        </>
      )}

      {/* Ingest sheet */}
      <Sheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Ingest New Dataset"
        description="Create a new Bronze-layer dataset"
        width="max-w-2xl"
      >
        <DatasetCreateForm onSuccess={(id) => {
          setCreateOpen(false)
          navigate({ to: `/datasets/${id}` })
        }} />
      </Sheet>

      {/* Dataset preview sheet */}
      <DatasetPreviewSheet
        listItem={preview}
        onClose={() => setPreview(null)}
      />
    </div>
  )
}
