import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  GitMerge, CheckCircle, Clock, XCircle,
  FlaskConical, TrendingUp, AlertCircle, CalendarDays, Loader2,
} from 'lucide-react'
import { DatePicker } from '@/components/ui/Select'
import {
  useBronzeQueue,
  useSilverQueue,
  useRecentRuns,
  usePromotionRequests,
} from '@/hooks/usePipeline'
import { useAuth } from '@/hooks/useAuth'
import Card, { CardHeader, CardTitle } from '@/components/ui/Card'
import { Tabs, TabList, Tab } from '@/components/ui/Tabs'
import LayerBadge from '@/components/common/LayerBadge'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { PERMS, ROUTES } from '@/constants'
import { formatRelative } from '@/utils/format'

// ── helpers ───────────────────────────────────────────────────────────────────

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}
function daysAgoStr(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}

const TYPE_LABELS = {
  time_series: 'Time Series', cross_sectional: 'Cross-Sectional',
  panel: 'Panel', administrative: 'Administrative',
  survey: 'Survey', geospatial: 'Geospatial',
}

// ── shared bits ───────────────────────────────────────────────────────────────

function StatusBadge({ status }) {
  const cfg = {
    passed:     { variant: 'success', icon: <CheckCircle size={10} /> },
    failed:     { variant: 'danger',  icon: <XCircle size={10} /> },
    pending:    { variant: 'warning', icon: <Clock size={10} /> },
    processing: { variant: 'info',    icon: <Loader2 size={10} className="animate-spin" /> },
    approved:   { variant: 'success', icon: <CheckCircle size={10} /> },
    rejected:   { variant: 'danger',  icon: <XCircle size={10} /> },
  }[status] ?? { variant: 'default', icon: null }

  return (
    <Badge variant={cfg.variant} size="xs">
      {cfg.icon} {status}
    </Badge>
  )
}

function RowSkeleton() {
  return (
    <div className="flex items-center justify-between p-3 rounded-md bg-surface2 border border-border animate-pulse">
      <div className="space-y-1.5 flex-1">
        <div className="h-3 w-48 rounded bg-border" />
        <div className="h-2.5 w-32 rounded bg-border" />
      </div>
      <div className="h-6 w-16 rounded bg-border ml-3" />
    </div>
  )
}

function SectionSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }, (_, i) => <RowSkeleton key={i} />)}
    </div>
  )
}

// ── tab panels ────────────────────────────────────────────────────────────────

function BronzePanel() {
  const { data: queue, isLoading } = useBronzeQueue()
  const bronze = queue?.bronze_awaiting_validation ?? []

  if (isLoading) return <SectionSkeleton rows={4} />

  if (bronze.length === 0) {
    return (
      <div className="flex items-center gap-2 text-success text-sm py-4">
        <CheckCircle size={14} />
        <span>All Bronze datasets have been validated.</span>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {bronze.map((d) => (
        <div
          key={d.id}
          className="flex items-center justify-between p-3 rounded-md bg-surface2 border border-border"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-text truncate">{d.name}</p>
            <p className="text-xs text-muted">
              {TYPE_LABELS[d.data_type] ?? d.data_type}
              {' · '}{d.source_org}
              {' · '}{formatRelative(d.submitted_at)}
            </p>
          </div>
          <Link to={ROUTES.PIPELINE_VALIDATE(d.id)}>
            <Button size="xs" variant="secondary" leftIcon={<FlaskConical size={12} />}>
              Validate
            </Button>
          </Link>
        </div>
      ))}
    </div>
  )
}

function SilverPanel() {
  const { data: queue, isLoading } = useSilverQueue()
  const silver = queue?.silver_ready_for_promotion ?? []

  if (isLoading) return <SectionSkeleton rows={3} />

  if (silver.length === 0) {
    return (
      <div className="flex items-center gap-2 text-muted text-sm py-4">
        <AlertCircle size={14} />
        <span>No Silver datasets ready for promotion yet.</span>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {silver.map((d) => (
        <Link
          key={d.id}
          to={ROUTES.DATASET_DETAIL(d.id)}
          className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-text truncate">{d.name}</p>
            <p className="text-xs text-muted">{d.source_org}</p>
          </div>
          <div className="flex items-center gap-2 ml-3">
            <span className="text-xs text-success font-medium">
              {Math.round(d.quality_score ?? 0)}/100
            </span>
            <LayerBadge layer="silver" size="xs" />
          </div>
        </Link>
      ))}
    </div>
  )
}

function RecentValidationsPanel() {
  const [dateFrom, setDateFrom] = useState(daysAgoStr(7))
  const [dateTo,   setDateTo]   = useState(todayStr)

  const { data: runs, isLoading } = useRecentRuns(dateFrom, dateTo)
  const results = runs?.results ?? []

  return (
    <div className="space-y-4">
      {/* Date range filter */}
      <div className="flex items-center gap-2">
        <CalendarDays size={13} className="text-muted" />
        <DatePicker
          value={dateFrom}
          onChange={setDateFrom}
          maxDate={dateTo ? new Date(dateTo) : undefined}
          wrapperClassName="w-36"
        />
        <span className="text-xs text-muted">to</span>
        <DatePicker
          value={dateTo}
          onChange={setDateTo}
          minDate={dateFrom ? new Date(dateFrom) : undefined}
          maxDate={new Date()}
          wrapperClassName="w-36"
        />
        {!isLoading && (
          <span className="text-xs text-muted ml-1">{runs?.count ?? 0} runs</span>
        )}
        <Link to="/pipeline/runs" className="ml-auto">
          <span className="text-xs text-accent hover:underline">View all →</span>
        </Link>
      </div>

      {isLoading ? (
        <SectionSkeleton rows={4} />
      ) : results.length === 0 ? (
        <div className="flex items-center gap-2 text-muted text-sm py-2">
          <AlertCircle size={14} />
          <span>No validation runs in this date range.</span>
        </div>
      ) : (
        <div className="space-y-2">
          {results.map((r) => (
            <Link
              key={r.id}
              to={`/pipeline/runs/${r.id}`}
              className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-text">{r.dataset_name}</p>
                <p className="text-xs text-muted">
                  {r.validation_type} · {r.run_by_name} · {formatRelative(r.run_at)}
                </p>
              </div>
              <div className="flex items-center gap-2 ml-3">
                {r.quality_score != null && (
                  <span className="text-xs text-muted">{Math.round(r.quality_score)}/100</span>
                )}
                <StatusBadge status={r.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function PipelinePage() {
  const { hasPermission } = useAuth()
  const [activeTab, setActiveTab] = useState('bronze')

  const { data: bronzeQueue } = useBronzeQueue()
  const { data: silverQueue } = useSilverQueue()
  const { data: promos }      = usePromotionRequests({ page_size: 10 })

  const bronzeCount   = bronzeQueue?.bronze_awaiting_validation?.length
  const silverCount   = silverQueue?.silver_ready_for_promotion?.length
  const pendingPromos = promos?.results?.filter((p) => p.status === 'pending') ?? []

  const canValidate = hasPermission(PERMS.VALIDATE_SILVER)
  const canPromote  = hasPermission(PERMS.PROMOTE_GOLD)

  return (
    <div className="p-8 max-w-screen-xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl text-text">Pipeline</h1>
        <p className="text-sm text-muted mt-0.5">Validation queue, runs, and promotion requests</p>
      </div>

      {/* Quick nav */}
      <div className="grid grid-cols-2 gap-4">
        {canValidate && (
          <Link to="/pipeline/runs">
            <Card className="hover:border-border2 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-info/10 text-info">
                  <GitMerge size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text group-hover:text-accent transition-colors">
                    Validation Runs
                  </p>
                  <p className="text-xs text-muted">All runs history</p>
                </div>
              </div>
            </Card>
          </Link>
        )}
        {(canValidate || canPromote) && (
          <Link to="/pipeline/promotions">
            <Card className="hover:border-border2 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-gold-bg text-gold-text">
                  <CheckCircle size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text group-hover:text-accent transition-colors">
                    Promotion Requests
                  </p>
                  <p className="text-xs text-muted">
                    {pendingPromos.length} pending · {promos?.count ?? 0} total
                  </p>
                </div>
              </div>
            </Card>
          </Link>
        )}
      </div>

      {/* Main tabbed queue */}
      <Card>
        <CardHeader>
          <Tabs value={activeTab} onChange={setActiveTab}>
            <TabList>
              {canValidate && (
                <Tab value="bronze" count={bronzeCount}>
                  <span className="flex items-center gap-1.5">
                    <FlaskConical size={12} />
                    Bronze
                  </span>
                </Tab>
              )}
              {(canValidate || canPromote) && (
                <Tab value="silver" count={silverCount}>
                  <span className="flex items-center gap-1.5">
                    <TrendingUp size={12} />
                    Silver
                  </span>
                </Tab>
              )}
              <Tab value="recent">
                <span className="flex items-center gap-1.5">
                  <GitMerge size={12} />
                  Recent Validations
                </span>
              </Tab>
            </TabList>
          </Tabs>
        </CardHeader>

        <div className="pt-1">
          {activeTab === 'bronze' && <BronzePanel />}
          {activeTab === 'silver' && <SilverPanel />}
          {activeTab === 'recent' && <RecentValidationsPanel />}
        </div>
      </Card>

      {/* Pending promotion approvals */}
      {pendingPromos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Review</CardTitle>
            <Link to="/pipeline/promotions?status=pending">
              <span className="text-xs text-accent hover:underline">View all →</span>
            </Link>
          </CardHeader>
          <div className="space-y-2">
            {pendingPromos.map((p) => (
              <Link
                key={p.id}
                to={`/pipeline/promotions/${p.id}`}
                className="flex items-center justify-between p-3 rounded-md bg-surface2 hover:bg-border transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text">{p.dataset_name}</p>
                  <p className="text-xs text-muted">
                    {p.from_layer} → {p.to_layer} · {p.requested_by_name}
                    {' · '}{formatRelative(p.requested_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <LayerBadge layer={p.to_layer} size="xs" />
                  <StatusBadge status={p.status} />
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
