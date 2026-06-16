import { useParams, Link, useNavigate } from '@tanstack/react-router'
import { Download, Globe, Database, ArrowLeft, ExternalLink } from 'lucide-react'
import { useDataset, useDatasetFiles } from '@/hooks/useDatasets'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import LayerBadge from '@/components/common/LayerBadge'
import QualityScore, { QualityBar } from '@/components/common/QualityScore'
import { PageSpinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/constants'
import { formatDate, formatDateTime } from '@/utils/format'

const ACCESS_TIER_LABELS = {
  public_free: 'Public Free',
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

function Sk({ className }) {
  return <div className={`animate-pulse rounded bg-border ${className}`} />
}

export default function CatalogDetailPage() {
  const { id } = useParams({ strict: false })
  const navigate = useNavigate()
  const { data: dataset, isLoading } = useDataset(id)
  const { data: files, isLoading: filesLoading } = useDatasetFiles(id)

  if (isLoading) return <PageSpinner />
  if (!dataset) return null

  const tiers   = Array.isArray(dataset.access_tier) ? dataset.access_tier : (dataset.access_tier ? [dataset.access_tier] : [])
  const sectors = dataset.sector_scope   ?? []
  const geos        = dataset.geography_scope ?? []
  const downloadableFiles = (files ?? []).filter((f) => f.kind !== 'raw')

  return (
    <div className="max-w-screen-lg mx-auto px-6 py-8 space-y-6">
      <Link to="/catalog" className="inline-flex items-center gap-1 text-xs text-muted hover:text-text">
        <ArrowLeft size={12} /> Data Catalog
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <LayerBadge layer="gold" />
            {tiers.map((t) => (
              <Badge key={t} variant={ACCESS_TIER_VARIANTS[t] ?? 'default'}>
                {ACCESS_TIER_LABELS[t] ?? t}
              </Badge>
            ))}
          </div>
          <h1 className="font-heading text-2xl text-text">{dataset.name}</h1>
          <p className="text-sm text-muted mt-1">{dataset.source_org}</p>
        </div>
        <div className="shrink-0 flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<ExternalLink size={13} />}
            onClick={() => navigate({ to: ROUTES.DATASET_DETAIL(dataset.id) })}
          >
            Full Details
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main content */}
        <div className="col-span-2 space-y-6">
          {/* Quality bar */}
          <Card>
            <div className="flex items-center gap-4">
              <QualityScore score={dataset.quality_score} size="lg" />
              <div className="flex-1">
                <p className="text-xs text-muted mb-1">Quality score</p>
                <QualityBar score={dataset.quality_score} />
              </div>
            </div>
          </Card>

          {/* Description */}
          {dataset.description && (
            <Card>
              <CardHeader><CardTitle>About this dataset</CardTitle></CardHeader>
              <p className="text-sm text-text leading-relaxed">{dataset.description}</p>
              {dataset.methodology && (
                <div className="mt-4 pt-4 border-t border-border">
                  <p className="text-xs text-muted uppercase tracking-wide mb-2">Methodology</p>
                  <p className="text-sm text-text leading-relaxed">{dataset.methodology}</p>
                </div>
              )}
            </Card>
          )}

          {/* Schema */}
          {dataset.columns?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Schema</CardTitle>
                <span className="text-xs text-muted">{dataset.columns.length} columns</span>
              </CardHeader>
              <div className="space-y-1">
                {dataset.columns.map((col) => (
                  <div key={col.id} className="flex items-center justify-between py-1.5 border-b border-border/40 last:border-0">
                    <div>
                      <span className="text-xs font-mono text-accent">{col.key}</span>
                      {col.label !== col.key && (
                        <span className="ml-2 text-xs text-text">{col.label}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default" size="xs">{col.data_type}</Badge>
                      {col.required && <Badge variant="warning" size="xs">required</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Files */}
          {!filesLoading && downloadableFiles.length > 0 && (
            <Card>
              <CardHeader><CardTitle>Downloads</CardTitle></CardHeader>
              <div className="space-y-2">
                {downloadableFiles.map((f) => (
                  <a
                    key={f.id}
                    href={f.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-md border border-border bg-surface2 hover:border-accent/40 transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Download size={13} className="text-muted group-hover:text-accent shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm text-text truncate">{f.file_name}</p>
                        <p className="text-xs text-muted">{f.size_display}</p>
                      </div>
                    </div>
                    <Badge variant="default" size="xs">{f.mime_type?.split('/')[1]?.toUpperCase() ?? 'FILE'}</Badge>
                  </a>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <dl className="space-y-3 text-sm">
              {[
                ['Type',       dataset.data_type],
                ['Frequency',  dataset.frequency || '—'],
                ['Unit',       dataset.unit      || '—'],
                ['License',    dataset.license],
                ['Published',  formatDate(dataset.promoted_at || dataset.submitted_at)],
                ['Version',    `v${dataset.version}`],
                ['Rows',       (dataset.row_count ?? 0).toLocaleString()],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted">{k}</dt>
                  <dd className="text-text">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {/* Coverage */}
          {(dataset.ref_period_start || dataset.ref_period_end) && (
            <Card>
              <CardHeader><CardTitle>Coverage</CardTitle></CardHeader>
              <div className="text-sm space-y-1">
                {dataset.ref_period_start && (
                  <p className="text-muted">From <span className="text-text">{formatDate(dataset.ref_period_start)}</span></p>
                )}
                {dataset.ref_period_end && (
                  <p className="text-muted">To <span className="text-text">{formatDate(dataset.ref_period_end)}</span></p>
                )}
              </div>
            </Card>
          )}

          {/* Taxonomy */}
          {(sectors.length > 0 || geos.length > 0) && (
            <Card>
              <CardHeader><CardTitle>Classification</CardTitle></CardHeader>
              <div className="space-y-3">
                {sectors.length > 0 && (
                  <div>
                    <p className="text-xs text-muted mb-1.5">Sectors</p>
                    <div className="flex flex-wrap gap-1">
                      {sectors.map((s) => <Badge key={s.id} variant="default" size="xs">{s.name}</Badge>)}
                    </div>
                  </div>
                )}
                {geos.length > 0 && (
                  <div>
                    <p className="text-xs text-muted mb-1.5">Geographies</p>
                    <div className="flex flex-wrap gap-1">
                      {geos.map((g) => <Badge key={g.id} variant="info" size="xs">{g.name}</Badge>)}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
