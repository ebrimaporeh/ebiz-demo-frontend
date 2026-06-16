import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Search, BookOpen, Database, X, SlidersHorizontal } from 'lucide-react'
import { useDatasets } from '@/hooks/useDatasets'
import { useSectors, useGeographies } from '@/hooks/useTaxonomy'
import Badge from '@/components/ui/Badge'
import Select, { SelectSearch } from '@/components/ui/Select'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import QualityScore from '@/components/common/QualityScore'
import { ACCESS_TIERS, DATA_TYPES, ROUTES } from '@/constants'
import { formatDate } from '@/utils/format'

const ACCESS_TIER_LABELS = {
  public_free: 'Free',
  researcher:  'Researcher',
  api:         'API',
  enterprise:  'Enterprise',
}

const ACCESS_TIER_VARIANTS = {
  public_free: 'success',
  researcher:  'info',
  api:         'warning',
  enterprise:  'accent',
}

// ── Card skeleton ──────────────────────────────────────────────────────────────

function Sk({ className }) {
  return <div className={`animate-pulse rounded bg-border ${className}`} />
}

function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 space-y-3 animate-pulse">
      <div className="flex items-start gap-2">
        <div className="flex-1 space-y-1.5">
          <Sk className="h-3.5 w-4/5" />
          <Sk className="h-3 w-3/5" />
          <Sk className="h-2.5 w-24" />
        </div>
        <Sk className="h-5 w-16 rounded-full shrink-0" />
      </div>
      <Sk className="h-3 w-full" />
      <Sk className="h-3 w-5/6" />
      <Sk className="h-3 w-2/3" />
      <div className="flex gap-1.5 pt-1">
        <Sk className="h-4 w-14 rounded-full" />
        <Sk className="h-4 w-16 rounded-full" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-border/40">
        <Sk className="h-3 w-20" />
        <Sk className="h-6 w-6 rounded-full" />
      </div>
    </div>
  )
}

// ── Dataset card ───────────────────────────────────────────────────────────────

function DatasetCard({ dataset }) {
  const sectors = dataset.sector_scope   ?? []
  const geos    = dataset.geography_scope ?? []
  const tiers   = Array.isArray(dataset.access_tier) ? dataset.access_tier : (dataset.access_tier ? [dataset.access_tier] : [])

  return (
    <Link to={ROUTES.DATASET_DETAIL(dataset.id)} className="block h-full">
      <div className="h-full rounded-xl border border-border bg-surface hover:border-accent/40 hover:shadow-md transition-all flex flex-col p-5 gap-3">
        {/* Title row */}
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-text line-clamp-2 leading-snug">
              {dataset.name}
            </h3>
            <p className="text-[10px] text-muted mt-0.5">
              {dataset.source_org} · {formatDate(dataset.submitted_at)}
            </p>
          </div>
          {tiers.length > 0 && (
            <div className="flex flex-col gap-0.5 items-end shrink-0">
              {tiers.map((t) => (
                <Badge key={t} variant={ACCESS_TIER_VARIANTS[t] ?? 'default'} size="xs">
                  {ACCESS_TIER_LABELS[t] ?? t}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Description */}
        {dataset.description && (
          <p className="text-xs text-muted line-clamp-3 leading-relaxed flex-1">{dataset.description}</p>
        )}

        {/* Taxonomy tags */}
        {(sectors.length > 0 || geos.length > 0) && (
          <div className="flex flex-wrap gap-1">
            {sectors.slice(0, 2).map((s) => (
              <Badge key={s.id} variant="default" size="xs">{s.name}</Badge>
            ))}
            {geos.slice(0, 2).map((g) => (
              <Badge key={g.id} variant="info" size="xs">{g.name}</Badge>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs text-muted">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Database size={10} className="shrink-0" />
              {(dataset.row_count ?? 0).toLocaleString()} rows
            </span>
            {dataset.columns?.length > 0 && (
              <span>{dataset.columns.length} columns</span>
            )}
          </div>
          {dataset.quality_score != null && (
            <QualityScore score={dataset.quality_score} size="sm" />
          )}
        </div>
      </div>
    </Link>
  )
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function CatalogBrowsePage() {
  const [search,     setSearch]     = useState('')
  const [dataType,   setDataType]   = useState('')
  const [accessTier, setAccessTier] = useState('')
  const [sector,     setSector]     = useState('')
  const [geography,  setGeography]  = useState('')
  const [page,       setPage]       = useState(1)

  const { data: sectorsData }  = useSectors({ page_size: 200 })
  const { data: geosData }     = useGeographies({ page_size: 200 })

  const sectorOptions  = (sectorsData?.results  ?? []).map((s) => ({ value: String(s.id), label: s.name }))
  const geoOptions     = (geosData?.results     ?? []).map((g) => ({ value: String(g.id), label: `${g.name} (${g.level_display})` }))

  const { data, isLoading, isFetching } = useDatasets({
    layer: 'gold',
    is_published: true,
    page,
    page_size: 15,
    ...(search     && { search }),
    ...(dataType   && { data_type: dataType }),
    ...(accessTier && { access_tier: accessTier }),
    ...(sector     && { sector }),
    ...(geography  && { geography }),
  })

  const datasets = data?.results ?? []

  const activeFilterCount = [search, dataType, accessTier, sector, geography].filter(Boolean).length

  function clearFilters() {
    setSearch('')
    setDataType('')
    setAccessTier('')
    setSector('')
    setGeography('')
    setPage(1)
  }

  return (
    <div className="max-w-screen-xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <BookOpen size={18} className="text-accent" />
          <h1 className="font-heading text-2xl text-text">Data Catalog</h1>
        </div>
        <p className="text-sm text-muted">
          Published Gold-layer datasets from The Gambia and West Africa
          {!isLoading && <span className="ml-1">· {data?.count ?? 0} datasets</span>}
        </p>
      </div>

      <div className="flex gap-6 items-start">

        {/* ── Filter sidebar ─────────────────────────────────────────────────── */}
        <aside className="w-56 shrink-0 sticky top-6 space-y-5">
          {/* Sidebar header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={13} className="text-muted" />
              <span className="text-xs font-medium text-text uppercase tracking-wide">Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-accent text-white text-[9px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-[10px] text-muted hover:text-danger flex items-center gap-0.5 transition-colors"
              >
                <X size={10} />
                Clear all
              </button>
            )}
          </div>

          {/* Search */}
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Search</label>
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
              <input
                type="text"
                placeholder="Name, organisation…"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                className="w-full pl-7 pr-3 py-2 text-sm rounded-md border border-border bg-surface text-text placeholder:text-muted focus:outline-none focus:border-border2"
              />
              {search && (
                <button
                  onClick={() => { setSearch(''); setPage(1) }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-text"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Data type */}
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Data type</label>
            <Select
              options={DATA_TYPES}
              placeholder="All types"
              value={dataType}
              onChange={(opt) => { setDataType(opt?.value ?? ''); setPage(1) }}
              isClearable
            />
          </div>

          {/* Access tier */}
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Access tier</label>
            <Select
              options={ACCESS_TIERS}
              placeholder="All tiers"
              value={accessTier}
              onChange={(opt) => { setAccessTier(opt?.value ?? ''); setPage(1) }}
              isClearable
            />
          </div>

          {/* Sector */}
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Sector</label>
            <SelectSearch
              options={sectorOptions}
              placeholder="All sectors"
              value={sector}
              onChange={(opt) => { setSector(opt?.value ?? ''); setPage(1) }}
              isClearable
              isLoading={!sectorsData}
            />
          </div>

          {/* Geography */}
          <div className="space-y-1.5">
            <label className="text-xs text-muted font-medium uppercase tracking-wide">Geography</label>
            <SelectSearch
              options={geoOptions}
              placeholder="All geographies"
              value={geography}
              onChange={(opt) => { setGeography(opt?.value ?? ''); setPage(1) }}
              isClearable
              isLoading={!geosData}
            />
          </div>

          {/* Result count */}
          <p className={`text-xs transition-opacity ${isFetching ? 'opacity-50' : 'text-muted'}`}>
            {isLoading ? '—' : `${data?.count ?? 0} result${data?.count !== 1 ? 's' : ''}`}
          </p>
        </aside>

        {/* ── Card grid ──────────────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 space-y-5">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 9 }, (_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : datasets.length === 0 ? (
            <EmptyState
              title="No published datasets found"
              description={activeFilterCount > 0 ? 'Try adjusting or clearing your filters.' : 'No Gold-layer datasets have been published yet.'}
              action={
                activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-xs px-3 py-1.5 rounded-md border border-border text-muted hover:text-text hover:border-border2 transition-colors"
                  >
                    Clear all filters
                  </button>
                )
              }
            />
          ) : (
            <>
              <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
                {datasets.map((ds) => (
                  <DatasetCard key={ds.id} dataset={ds} />
                ))}
              </div>
              <Pagination page={page} total={data?.count ?? 0} pageSize={15} onChange={setPage} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
